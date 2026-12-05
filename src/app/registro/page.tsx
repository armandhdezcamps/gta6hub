import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { RegisterForm } from '@/components/auth/AuthForms';

export const metadata: Metadata = { title: 'Crear cuenta', robots: { index: false } };

function safe(next: unknown) {
  return typeof next === 'string' && next.startsWith('/') && !next.startsWith('//') ? next : '/perfil';
}

export default async function RegisterPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const next = safe((await searchParams).next);
  if (await getCurrentUser()) redirect(next);
  return (
    <AuthLayout title="Crear cuenta" lede="Gratis y sin publicidad. Lo que hayas marcado en este navegador se añadirá a tu cuenta.">
      <RegisterForm next={next} />
    </AuthLayout>
  );
}
