'use client';

import { useActionState, useEffect, useRef } from 'react';
import { changePasswordAction, updateBioAction, type FormState } from '@/app/actions/auth';
import { useToast } from '@/components/providers/Toaster';

export function BioForm({ initial }: { initial: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(updateBioAction, {});
  const toast = useToast();
  useEffect(() => {
    if (state.ok) toast('Presentación actualizada.');
  }, [state, toast]);
  return (
    <form action={action} className="stack">
      <label className="field">
        <span className="field__label">Presentación pública</span>
        <textarea name="bio" className="textarea" rows={4} maxLength={280} defaultValue={state.values?.bio ?? initial} />
        <span className="field__hint">Hasta 280 caracteres. Aparece en tu perfil.</span>
        {state.fieldErrors?.bio && <span className="field__error">{state.fieldErrors.bio}</span>}
      </label>
      <button type="submit" className="btn btn--sm" disabled={pending}>
        {pending ? 'Guardando…' : 'Guardar presentación'}
      </button>
    </form>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(changePasswordAction, {});
  const ref = useRef<HTMLFormElement>(null);
  const toast = useToast();
  useEffect(() => {
    if (state.ok) {
      ref.current?.reset();
      toast('Contraseña cambiada. Se han cerrado tus otras sesiones.');
    }
  }, [state, toast]);
  const e = state.fieldErrors ?? {};
  return (
    <form action={action} ref={ref} className="stack">
      <label className="field">
        <span className="field__label">Contraseña actual</span>
        <input type="password" name="current" className="input" autoComplete="current-password" aria-invalid={!!e.current} />
        {e.current && <span className="field__error">{e.current}</span>}
      </label>
      <label className="field">
        <span className="field__label">Nueva contraseña</span>
        <input type="password" name="next" className="input" autoComplete="new-password" minLength={10} aria-invalid={!!e.next} />
        {e.next && <span className="field__error">{e.next}</span>}
      </label>
      {state.error && <p className="field__error">{state.error}</p>}
      <button type="submit" className="btn btn--sm" disabled={pending}>
        {pending ? 'Cambiando…' : 'Cambiar contraseña'}
      </button>
    </form>
  );
}
