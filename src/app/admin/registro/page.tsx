import { recentAudit, requirePermission } from '@/lib/auth';
import { formatDate } from '@/lib/format';
import styles from '../admin.module.css';

export const metadata = { title: 'Registro de actividad' };

export default async function AuditPage() {
  await requirePermission('users.manage');
  const log = recentAudit(200);
  return (
    <>
      <header className={styles.pageHead}>
        <div>
          <p className="t-label">Seguridad</p>
          <h1>Registro de actividad</h1>
        </div>
        <p className="t-meta">Últimas 200 acciones del equipo</p>
      </header>
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Usuario</th>
              <th>Acción</th>
              <th>Objetivo</th>
            </tr>
          </thead>
          <tbody>
            {log.length === 0 && (
              <tr>
                <td colSpan={4} className="t-muted">
                  Sin actividad registrada.
                </td>
              </tr>
            )}
            {log.map((l) => (
              <tr key={l.id}>
                <td className="t-meta">
                  {formatDate(l.created_at, 'numeric')} {new Date(l.created_at).toLocaleTimeString('es-ES', { timeZone: 'Europe/Madrid' })}
                </td>
                <td>{l.username ?? '—'}</td>
                <td className="t-meta">{l.action}</td>
                <td className="t-small t-muted">{l.target}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
