import { headers } from 'next/headers';

/**
 * Limitador de frecuencia en memoria (ventana deslizante simple).
 * Suficiente para una sola instancia; con varias réplicas debe sustituirse
 * por un almacén compartido (Redis o tabla SQLite). Ver README → Producción.
 */
const buckets = new Map<string, number[]>();

/**
 * IP del cliente para los límites por conexión.
 *
 * Next solo rellena X-Forwarded-For cuando la petición no la trae, así que el primer valor de la lista
 * lo decide el cliente y no sirve para limitar. Se toma la entrada que añadió el último proxy de confianza:
 * por defecto la última (un proxy inverso delante, p. ej. nginx con `$proxy_add_x_forwarded_for`).
 * Con varios proxies encadenados (CDN + nginx), TRUSTED_PROXY_HOPS indica cuántos hay.
 *
 * Sin proxy delante la cabecera sigue siendo manipulable: por eso el inicio de sesión se limita también por cuenta.
 */
export function clientIp(h: Headers): string {
  const hops = Math.max(1, Number.parseInt(process.env.TRUSTED_PROXY_HOPS ?? '1', 10) || 1);
  const chain = (h.get('x-forwarded-for') ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return chain[Math.max(0, chain.length - hops)] || h.get('x-real-ip') || 'local';
}

export async function clientKey(scope: string): Promise<string> {
  return `${scope}:${clientIp(await headers())}`;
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
