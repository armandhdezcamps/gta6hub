import { requirePermission } from '@/lib/auth';
import { getCategories } from '@/lib/content';
import { TYPE_LABELS } from '@/lib/taxonomy';
import { ENTRY_TYPES } from '@/lib/types';
import { deleteCategoryAction } from '@/app/actions/admin';
import { CategoryForm } from './CategoryForm';
import styles from '../admin.module.css';

export const metadata = { title: 'Categorías' };

export default async function CategoriesPage() {
  await requirePermission('content.manage');
  return (
    <>
      <header className={styles.pageHead}>
        <div>
          <p className="t-label">Contenido</p>
          <h1>Categorías</h1>
        </div>
      </header>
      <div className="stack" style={{ ['--stack' as string]: '3rem' }}>
        {ENTRY_TYPES.map((t) => {
          const cats = getCategories(t);
          return (
            <section key={t} aria-labelledby={`cat-${t}`}>
              <h2 id={`cat-${t}`} className="t-h3" style={{ marginBottom: 'var(--s-3)' }}>
                {t === 'location' ? 'Localizaciones' : TYPE_LABELS[t].plural}
              </h2>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Nombre</th>
                    <th>Slug</th>
                    <th>Entradas</th>
                    <th>
                      <span className="sr-only">Acciones</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {cats.map((c) => (
                    <tr key={c.id}>
                      <td>
                        <CategoryForm type={t} category={c} />
                      </td>
                      <td className="t-meta">{c.slug}</td>
                      <td className="t-meta">{c.count}</td>
                      <td>
                        {c.count === 0 ? (
                          <form action={deleteCategoryAction}>
                            <input type="hidden" name="id" value={c.id} />
                            <button type="submit" className="t-meta link" style={{ color: 'var(--warn)' }}>
                              Eliminar
                            </button>
                          </form>
                        ) : (
                          <span className="t-meta">Con contenido</span>
                        )}
                      </td>
                    </tr>
                  ))}
                  <tr>
                    <td colSpan={4}>
                      <CategoryForm type={t} />
                    </td>
                  </tr>
                </tbody>
              </table>
            </section>
          );
        })}
      </div>
    </>
  );
}
