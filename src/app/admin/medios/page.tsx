import { requirePermission } from '@/lib/auth';
import { listMedia } from '@/lib/media';
import { formatDate } from '@/lib/format';
import { deleteMediaAction } from '@/app/actions/admin';
import { UploadForm } from './UploadForm';
import styles from '../admin.module.css';

export const metadata = { title: 'Medios' };

export default async function MediaPage() {
  await requirePermission('media.manage');
  const media = listMedia();
  return (
    <>
      <header className={styles.pageHead}>
        <div>
          <p className="t-label">Contenido</p>
          <h1>Medios</h1>
        </div>
      </header>
      <div className="notice notice--info" style={{ marginBottom: 'var(--s-6)' }}>
        <span>
          <strong>Solo imágenes autorizadas.</strong> Cada imagen exige crédito, licencia y texto alternativo. No subas capturas ni arte oficial sin
          un permiso que lo cubra.
        </span>
      </div>
      <UploadForm />
      <p className="t-label" style={{ margin: 'var(--s-7) 0 var(--s-3)' }}>
        Biblioteca · {media.length}
      </p>
      {media.length === 0 ? (
        <p className="t-muted t-small">Aún no hay imágenes. Mientras tanto, la web usa ilustraciones generadas.</p>
      ) : (
        <ul role="list" className={styles.mediaGrid}>
          {media.map((m) => (
            <li key={m.id} className={styles.mediaItem}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/media/${m.file}`} alt={m.alt} loading="lazy" />
              <span style={{ fontWeight: 600 }}>#{m.id} · {m.alt}</span>
              <span className="t-meta">
                {m.credit} · {m.license}
              </span>
              <span className="t-meta">
                {m.width && m.height ? `${m.width}×${m.height} · ` : ''}
                {Math.round(m.size / 1024)} KB · {formatDate(m.created_at, 'numeric')} · {m.uses} usos
              </span>
              {m.uses === 0 ? (
                <form action={deleteMediaAction}>
                  <input type="hidden" name="id" value={m.id} />
                  <button type="submit" className="t-meta link" style={{ color: 'var(--warn)' }}>
                    Eliminar
                  </button>
                </form>
              ) : (
                <span className="t-meta">En uso: no se puede eliminar</span>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
