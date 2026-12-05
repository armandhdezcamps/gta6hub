'use client';

import { useActionState, useEffect, useRef } from 'react';
import { commentAction } from '@/app/actions/community';
import type { FormState } from '@/app/actions/auth';
import { useToast } from '@/components/providers/Toaster';
import styles from './Comments.module.css';

export function CommentForm({
  targetType,
  targetId,
  path,
  username,
}: {
  targetType: 'entry' | 'post';
  targetId: number;
  path: string;
  username: string;
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(commentAction, {});
  const formRef = useRef<HTMLFormElement>(null);
  const toast = useToast();

  useEffect(() => {
    if (state.ok) {
      formRef.current?.reset();
      toast('Comentario publicado.');
    }
  }, [state, toast]);

  return (
    <form ref={formRef} action={action} className={styles.form} noValidate>
      <input type="hidden" name="targetType" value={targetType} />
      <input type="hidden" name="targetId" value={targetId} />
      <input type="hidden" name="path" value={path} />
      <label className="field">
        <span className="field__label">Comentar como {username}</span>
        <textarea
          name="body"
          className="textarea"
          rows={4}
          maxLength={2000}
          required
          defaultValue={state.values?.body}
          aria-invalid={!!state.fieldErrors?.body}
          aria-describedby="comment-hint"
          placeholder="Aporta datos, cita fuentes y avisa de los spoilers."
        />
        <span id="comment-hint" className="field__hint">
          Admite **negrita**, *cursiva* y enlaces. Los spoilers deben ir avisados al principio.
        </span>
        {state.fieldErrors?.body && <span className="field__error">{state.fieldErrors.body}</span>}
      </label>
      {state.error && (
        <p className="field__error" role="alert">
          {state.error}
        </p>
      )}
      <button type="submit" className="btn btn--primary" disabled={pending}>
        {pending ? 'Publicando…' : 'Publicar comentario'}
      </button>
    </form>
  );
}
