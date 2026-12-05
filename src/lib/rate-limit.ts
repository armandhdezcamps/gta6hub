import { headers } from 'next/headers';

/**
 * Limitador de frecuencia en memoria (ventana deslizante simple).
 * Suficiente para una sola instancia; con varias réplicas debe sustituirse
 * por un almacén compartido (Redis o tabla SQLite). Ver README → Producción.
 */
const buckets = new Map<string, number[]>();

export async function clientKey(scope: string): Promise<string> {
  const h = await headers();
  const ip = h.get('x-forwarded-for')?.split(',')[0]?.trim() || h.get('x-real-ip') || 'local';
  return `${scope}:${ip}`;
}

/** Devuelve true si la acción está permitida y la registra. */
export function hit(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const recent = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= max) {
    buckets.set(key, recent);
    return false;
  }
  recent.push(now);
  buckets.set(key, recent);
  if (buckets.size > 10_000) {
    for (const [k, v] of buckets) if (!v.some((t) => now - t < windowMs)) buckets.delete(k);
  }
  return true;
}
