const TZ = 'Europe/Madrid';

export function formatDate(iso: string | null | undefined, style: 'long' | 'short' | 'numeric' = 'long'): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  if (style === 'numeric') {
    return new Intl.DateTimeFormat('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: TZ }).format(d);
  }
  return new Intl.DateTimeFormat('es-ES', {
    day: 'numeric',
    month: style === 'long' ? 'long' : 'short',
    year: 'numeric',
    timeZone: TZ,
  }).format(d);
}

export function formatDayMonth(iso: string): { day: string; month: string; year: string } {
  const d = new Date(iso);
  return {
    day: new Intl.DateTimeFormat('es-ES', { day: '2-digit', timeZone: TZ }).format(d),
    month: new Intl.DateTimeFormat('es-ES', { month: 'short', timeZone: TZ }).format(d).replace('.', ''),
    year: new Intl.DateTimeFormat('es-ES', { year: 'numeric', timeZone: TZ }).format(d),
  };
}

export function relativeTime(iso: string, now = Date.now()): string {
  const diff = Math.round((new Date(iso).getTime() - now) / 1000);
  const rtf = new Intl.RelativeTimeFormat('es', { numeric: 'auto' });
  const abs = Math.abs(diff);
  if (abs < 60) return rtf.format(diff, 'second');
  if (abs < 3600) return rtf.format(Math.round(diff / 60), 'minute');
  if (abs < 86_400) return rtf.format(Math.round(diff / 3600), 'hour');
  if (abs < 86_400 * 30) return rtf.format(Math.round(diff / 86_400), 'day');
  return formatDate(iso, 'short');
}

/** Días transcurridos desde una fecha (el propio día cuenta como día 1). */
export function dayNumberSince(isoDate: string, now = new Date()): number {
  const start = new Date(`${isoDate}T00:00:00Z`).getTime();
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return Math.floor((today - start) / 86_400_000) + 1;
}

export function pad(n: number, width = 2) {
  return String(n).padStart(width, '0');
}

export function plural(n: number, one: string, many: string) {
  return `${n} ${n === 1 ? one : many}`;
}
