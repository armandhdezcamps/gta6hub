'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { loginAction, registerAction, type FormState } from '@/app/actions/auth';

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(loginAction, {});
  const e = state.fieldErrors ?? {};
  return (
    <form action={action} className="stack" style={{ ['--stack' as string]: '1.25rem' }} noValidate>
      <input type="hidden" name="next" value={next} />
      <label className="field">
        <span className="field__label">Correo electrónico</span>
        <input
          type="email"
          name="email"
          className="input"
          autoComplete="email"
          defaultValue={state.values?.email}
          aria-invalid={!!e.email}
          required
        />
        {e.email && <span className="field__error">{e.email}</span>}
      </label>
      <label className="field">
        <span className="field__label">Contraseña</span>
        <input type="password" name="password" className="input" autoComplete="current-password" aria-invalid={!!e.password} required />
        {e.password && <span className="field__error">{e.password}</span>}
      </label>
      {state.error && (
        <p className="field__error" role="alert">
          {state.error}
        </p>
      )}
      <button type="submit" className="btn btn--primary" disabled={pending} style={{ width: '100%' }}>
        {pending ? 'Entrando…' : 'Entrar'}
      </button>
      <p className="t-small t-muted">
        ¿No tienes cuenta?{' '}
        <Link href={`/registro?next=${encodeURIComponent(next)}`} className="link">
          Crea una en un minuto
        </Link>
        .
      </p>
    </form>
  );
}

export function RegisterForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(registerAction, {});
  const e = state.fieldErrors ?? {};
  return (
    <form action={action} className="stack" style={{ ['--stack' as string]: '1.25rem' }} noValidate>
      <input type="hidden" name="next" value={next} />
      <label className="field">
        <span className="field__label">Nombre de usuario</span>
        <input
          name="username"
          className="input"
          autoComplete="username"
          minLength={3}
          maxLength={24}
          defaultValue={state.values?.username}
          aria-invalid={!!e.username}
          aria-describedby="username-hint"
          required
        />
        <span id="username-hint" className="field__hint">
          Será público. De 3 a 24 caracteres: letras, números, punto, guion y guion bajo.
        </span>
        {e.username && <span className="field__error">{e.username}</span>}
      </label>
      <label className="field">
        <span className="field__label">Correo electrónico</span>
        <input type="email" name="email" className="input" autoComplete="email" defaultValue={state.values?.email} aria-invalid={!!e.email} required />
        {e.email && <span className="field__error">{e.email}</span>}
      </label>
      <label className="field">
        <span className="field__label">Contraseña</span>
        <input
          type="password"
          name="password"
          className="input"
          autoComplete="new-password"
          minLength={10}
          aria-invalid={!!e.password}
          aria-describedby="password-hint"
          required
        />
        <span id="password-hint" className="field__hint">
          Mínimo 10 caracteres. Mejor una frase larga que una palabra rara.
        </span>
        {e.password && <span className="field__error">{e.password}</span>}
      </label>
      <label className="check">
        <input type="checkbox" name="accept" />
        <span>
          Acepto las{' '}
          <Link href="/comunidad/normas" className="link" target="_blank">
            normas de la comunidad
          </Link>{' '}
          y la{' '}
          <Link href="/privacidad" className="link" target="_blank">
            política de privacidad
          </Link>
          .
        </span>
      </label>
      {e.accept && <span className="field__error">{e.accept}</span>}
      {state.error && (
        <p className="field__error" role="alert">
          {state.error}
        </p>
      )}
      <button type="submit" className="btn btn--primary" disabled={pending} style={{ width: '100%' }}>
        {pending ? 'Creando cuenta…' : 'Crear cuenta'}
      </button>
      <p className="t-small t-muted">
        ¿Ya tienes cuenta?{' '}
        <Link href={`/entrar?next=${encodeURIComponent(next)}`} className="link">
          Entra
        </Link>
        .
      </p>
    </form>
  );
}
