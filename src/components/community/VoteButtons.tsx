'use client';

import { useOptimistic, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { voteAction } from '@/app/actions/community';
import { useToast } from '@/components/providers/Toaster';
import { Icon } from '@/components/ui/Icon';
import styles from './VoteButtons.module.css';

export function VoteButtons({
  postId,
  score,
  myVote,
  signedIn,
}: {
  postId: number;
  score: number;
  myVote: -1 | 0 | 1;
  signedIn: boolean;
}) {
  const [state, setState] = useState({ score, myVote });
  const [optimistic, setOptimistic] = useOptimistic(state);
  const [pending, start] = useTransition();
  const toast = useToast();
  const router = useRouter();

  const vote = (value: -1 | 1) => {
    if (!signedIn) {
      router.push(`/entrar?next=/comunidad/${postId}`);
      return;
    }
    const next = (optimistic.myVote === value ? 0 : value) as -1 | 0 | 1;
    start(async () => {
      setOptimistic({ score: optimistic.score - optimistic.myVote + next, myVote: next });
      const res = await voteAction(postId, next);
      if (res.ok && typeof res.score === 'number') setState({ score: res.score, myVote: next });
      else toast(res.error ?? 'No se ha podido registrar el voto.', 'error');
    });
  };

  return (
    <div className={styles.votes} aria-label="Votación">
      <button
        type="button"
        className={styles.btn}
        aria-pressed={optimistic.myVote === 1}
        aria-label="Votar a favor"
        onClick={() => vote(1)}
        disabled={pending}
      >
        <Icon name="arrowUp" size={18} />
      </button>
      <span className={styles.score} aria-live="polite">
        {optimistic.score}
      </span>
      <button
        type="button"
        className={styles.btn}
        aria-pressed={optimistic.myVote === -1}
        aria-label="Votar en contra"
        onClick={() => vote(-1)}
        disabled={pending}
      >
        <Icon name="arrowDown" size={18} />
      </button>
    </div>
  );
}
