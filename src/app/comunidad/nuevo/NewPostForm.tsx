'use client';

import { useActionState } from 'react';
import { createPostAction } from '@/app/actions/community';
import type { FormState } from '@/app/actions/auth';
import { POST_KINDS, type PostKind } from '@/lib/taxonomy';
import { REGIONS } from '@/lib/leonida';
import styles from '../comunidad.module.css';

const HINTS: Record<PostKind, string> = {
  discovery: 'Algo que has visto en partida',
  theory: 'Una interpretación o hipótesis',
  question: 'Una duda para la comunidad',
};

export function NewPostForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(createPostAction, {});
  const v = state.values ?? {};
  const e = state.fieldErrors ?? {};
  return (
    <form action={action} className={styles.form} noValidate>
      <fieldset className={styles.kinds}>
        <legend className="field__label">Tipo</legend>
        {(Object.keys(POST_KINDS) as PostKind[]).map((k, i) => (
          <label key={k} className={styles.kind}>
            <input type="radio" name="kind" value={k} defaultChecked={v.kind ? v.kind === k : i === 0} />
            <span className={styles.kindName}>{POST_KINDS[k].label}</span>
            <span className="t-small t-muted">{HINTS[k]}</span>
          </label>
        ))}
      </fieldset>
      {e.kind && <span className="field__error">{e.kind}</span>}

      <label className="field">
        <span className="field__label">Título</span>
        <input name="title" className="input" maxLength={140} defaultValue={v.title} aria-invalid={!!e.title} required />
        {e.title && <span className="field__error">{e.title}</span>}
      </label>

      <label className="field">
        <span className="field__label">Región (opcional)</span>
        <select name="region" className="select" defaultValue={v.region ?? ''}>
          <option value="">Sin región concreta</option>
          {REGIONS.map((r) => (
            <option key={r.slug} value={r.slug}>
              {r.name}
            </option>
          ))}
        </select>
      </label>

      <label className="field">
        <span className="field__label">Texto</span>
        <textarea name="body" className="textarea" rows={10} maxLength={8000} defaultValue={v.body} aria-invalid={!!e.body} required />
        <span className="field__hint">Admite **negrita**, *cursiva*, listas y enlaces.</span>
        {e.body && <span className="field__error">{e.body}</span>}
      </label>

      <label className="check">
        <input type="checkbox" name="spoilers" value="ack" />
        He avisado de cualquier spoiler al principio del texto.
      </label>
      {e.spoilers && <span className="field__error">{e.spoilers}</span>}

      {state.error && (
        <p className="field__error" role="alert">
          {state.error}
        </p>
      )}
      <div>
        <button type="submit" className="btn btn--primary" disabled={pending}>
          {pending ? 'Publicando…' : 'Publicar'}
        </button>
      </div>
    </form>
  );
}
