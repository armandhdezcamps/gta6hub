import type { Evidence, Spoiler, Verification } from '@/lib/types';
import { EVIDENCE_META, SPOILER_META, VERIFICATION_META } from '@/lib/taxonomy';
import styles from './Badges.module.css';

/**
 * Estado de verificación. Se distingue por forma además de por color (accesible sin color):
 * oficial ●, en el juego ■, comunidad ◐, teoría ◇, pendiente ○.
 */
function Glyph({ v }: { v: Verification }) {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true" className={styles.glyph}>
      {v === 'official' && <circle cx="5" cy="5" r="4" fill="currentColor" />}
      {v === 'ingame' && <rect x="1.2" y="1.2" width="7.6" height="7.6" fill="currentColor" />}
      {v === 'community' && (
        <>
          <circle cx="5" cy="5" r="3.9" fill="none" stroke="currentColor" strokeWidth="1.2" />
          <path d="M5 1.1a3.9 3.9 0 0 1 0 7.8Z" fill="currentColor" />
        </>
      )}
      {v === 'theory' && <path d="M5 .8 9.2 5 5 9.2.8 5Z" fill="none" stroke="currentColor" strokeWidth="1.2" />}
      {v === 'pending' && (
        <circle cx="5" cy="5" r="3.9" fill="none" stroke="currentColor" strokeWidth="1.2" strokeDasharray="1.6 1.4" />
      )}
    </svg>
  );
}

export function VerificationBadge({ value, long = false }: { value: Verification; long?: boolean }) {
  const meta = VERIFICATION_META[value];
  return (
    <span className={styles.verification} data-v={value} title={meta.description}>
      <Glyph v={value} />
      <span>{long ? meta.label : meta.short}</span>
    </span>
  );
}

/** Nivel de evidencia del mapa: reutiliza la forma y el color del estado de verificación equivalente. */
const EVIDENCE_GLYPH: Record<Evidence, Verification> = {
  official: 'official',
  visual: 'ingame',
  community: 'community',
  hypothesis: 'theory',
  unverified: 'pending',
};

export function EvidenceGlyph({ value }: { value: Evidence }) {
  return <Glyph v={EVIDENCE_GLYPH[value]} />;
}

export function EvidenceBadge({ value, long = false }: { value: Evidence; long?: boolean }) {
  const meta = EVIDENCE_META[value];
  return (
    <span className={styles.verification} data-v={EVIDENCE_GLYPH[value]} title={meta.description}>
      <Glyph v={EVIDENCE_GLYPH[value]} />
      <span>{long ? meta.label : meta.short}</span>
    </span>
  );
}

export function SpoilerBadge({ value }: { value: Spoiler }) {
  const meta = SPOILER_META[value];
  return (
    <span className={styles.spoiler} data-s={value} title={meta.description}>
      {meta.label}
    </span>
  );
}

export function DemoTag({ label = 'Demo' }: { label?: string }) {
  return (
    <span className="demo-tag" title="Contenido de demostración: no procede del juego">
      {label}
    </span>
  );
}
