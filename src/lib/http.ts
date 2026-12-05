import { NextResponse } from 'next/server';

/**
 * Defensa CSRF para rutas API que mutan estado: exige JSON (fuerza preflight CORS)
 * y que el Origin, si viene, coincida con el Host de la petición.
 */
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get('origin');
  if (!origin) return req.method === 'GET';
  try {
    const host = req.headers.get('x-forwarded-host') ?? req.headers.get('host');
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export function json<T>(data: T, init?: ResponseInit) {
  return NextResponse.json(data, init);
}

export function fail(status: number, error: string) {
  return NextResponse.json({ ok: false, error }, { status });
}

export async function readJson(req: Request): Promise<unknown> {
  const type = req.headers.get('content-type') ?? '';
  if (!type.includes('application/json')) return null;
  try {
    return await req.json();
  } catch {
    return null;
  }
}
