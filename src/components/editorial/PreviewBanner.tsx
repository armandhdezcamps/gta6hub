import Link from 'next/link';

export function PreviewBanner({ id, status }: { id: number; status: string }) {
  return (
    <div
      role="status"
      style={{
        background: 'var(--c-coral)',
        color: '#16171b',
        fontFamily: 'var(--font-mono)',
        fontSize: 12,
        letterSpacing: '0.1em',
        textTransform: 'uppercase',
      }}
    >
      <div className="wrap" style={{ display: 'flex', justifyContent: 'space-between', gap: 16, padding: '10px var(--gutter)' }}>
        <span>Vista previa · Estado: {status === 'draft' ? 'borrador' : 'archivado'} · No visible para el público</span>
        <Link href={`/admin/contenido/${id}`} style={{ textDecoration: 'underline' }}>
          Volver al editor
        </Link>
      </div>
    </div>
  );
}
