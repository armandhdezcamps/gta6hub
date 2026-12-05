import { requirePermission } from '@/lib/auth';
import { all } from '@/lib/db';
import { formatDate } from '@/lib/format';
import { ROLE_LABELS } from '@/lib/taxonomy';
import { ROLES, type Role } from '@/lib/types';
import { setBanAction, setRoleAction } from '@/app/actions/admin';
import styles from '../admin.module.css';

export const metadata = { title: 'Usuarios' };

export default async function UsersPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const me = await requirePermission('users.manage');
  const q = ((await searchParams).q ?? '').trim().slice(0, 60);
  const users = all<{ id: number; username: string; email: string; role: Role; banned_at: string | null; created_at: string; posts: number }>(
    `SELECT u.id, u.username, u.email, u.role, u.banned_at, u.created_at,
            (SELECT COUNT(*) FROM posts p WHERE p.user_id = u.id) AS posts
     FROM users u ${q ? 'WHERE u.username LIKE ? OR u.email LIKE ?' : ''}
     ORDER BY u.id DESC LIMIT 200`,
    ...(q ? [`%${q}%`, `%${q}%`] : []),
  );
  return (
    <>
      <header className={styles.pageHead}>
        <div>
          <p className="t-label">Comunidad</p>
          <h1>Usuarios y roles</h1>
        </div>
      </header>
      <dl className="t-small t-muted" style={{ display: 'grid', gap: 4, marginBottom: 'var(--s-5)' }}>
        <div>
          <strong>Editor:</strong> crea y publica contenido y medios.
        </div>
        <div>
          <strong>Moderador:</strong> revisa denuncias y modera la comunidad.
        </div>
        <div>
          <strong>Administrador:</strong> todo lo anterior, más usuarios, roles y registro de actividad.
        </div>
      </dl>
      <form method="get" className={styles.toolbar}>
        <input name="q" defaultValue={q} className="input" placeholder="Buscar por nombre o correo" style={{ maxWidth: 320, minHeight: 38 }} />
        <button type="submit" className="btn btn--sm">
          Buscar
        </button>
      </form>
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Usuario</th>
              <th>Correo</th>
              <th>Alta</th>
              <th>Publicaciones</th>
              <th>Rol</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td style={{ fontWeight: 600 }}>{u.username}</td>
                <td className="t-small t-muted">{u.email}</td>
                <td className="t-meta">{formatDate(u.created_at, 'numeric')}</td>
                <td className="t-meta">{u.posts}</td>
                <td>
                  {u.id === me.id ? (
                    <span className="t-meta">{ROLE_LABELS[u.role]} (tú)</span>
                  ) : (
                    <form action={setRoleAction} className={styles.inline}>
                      <input type="hidden" name="id" value={u.id} />
                      <select name="role" defaultValue={u.role} className="select" style={{ minHeight: 34, maxWidth: 170 }} aria-label={`Rol de ${u.username}`}>
                        {ROLES.map((r) => (
                          <option key={r} value={r}>
                            {ROLE_LABELS[r]}
                          </option>
                        ))}
                      </select>
                      <button type="submit" className="btn btn--sm">
                        Aplicar
                      </button>
                    </form>
                  )}
                </td>
                <td>
                  {u.id !== me.id && (
                    <form action={setBanAction}>
                      <input type="hidden" name="id" value={u.id} />
                      <input type="hidden" name="ban" value={u.banned_at ? '0' : '1'} />
                      <button type="submit" className={`btn btn--sm ${u.banned_at ? '' : 'btn--danger'}`}>
                        {u.banned_at ? 'Reactivar' : 'Suspender'}
                      </button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
