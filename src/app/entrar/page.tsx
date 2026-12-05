import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { LoginForm } from '@/components/auth/AuthForms';

export const metadata: Metadata = { title: 'Entrar', robots: { index: false } };

function safe(next: unknown) {
  return typeof next === 'string' && next.startsWith('/') && !next.startsWith('//') ? next : '/perfil';
}

export default async function LoginPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const next = safe((await searchParams).next);
  if (await getCurrentUser()) redirect(next);
  return (
    <AuthLayout title="Entrar" lede="Accede para sincronizar tu progreso y participar en la comunidad.">
      <LoginForm next={next} />
    </AuthLayout>
  );
}
