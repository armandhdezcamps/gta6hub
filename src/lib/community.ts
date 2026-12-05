import { all, get, run, tx } from './db';
import type { PostKind, ReportReason } from './taxonomy';

export interface Post {
  id: number;
  userId: number;
  username: string;
  kind: PostKind;
  title: string;
  body: string;
  region: string | null;
  status: 'visible' | 'hidden' | 'removed';
  score: number;
  commentCount: number;
  createdAt: string;
  myVote: -1 | 0 | 1;
  openReports?: number;
}

interface PostRow {
  id: number;
  user_id: number;
  username: string;
  kind: PostKind;
  title: string;
  body: string;
  region: string | null;
  status: Post['status'];
  score: number;
  comment_count: number;
  created_at: string;
  my_vote: number | null;
  open_reports?: number;
}

const mapPost = (r: PostRow): Post => ({
  id: r.id,
  userId: r.user_id,
  username: r.username,
  kind: r.kind,
  title: r.title,
  body: r.body,
  region: r.region,
  status: r.status,
  score: r.score,
  commentCount: r.comment_count,
  createdAt: r.created_at,
  myVote: (r.my_vote ?? 0) as Post['myVote'],
  openReports: r.open_reports,
});

/** Umbral de denuncias distintas que oculta automáticamente un contenido hasta revisión. */
export const AUTO_HIDE_REPORTS = 3;

export function listPosts(opts: {
  kind?: PostKind;
  sort?: 'recent' | 'top';
  limit?: number;
  offset?: number;
  viewerId?: number | null;
  status?: Post['status'] | 'all';
  userId?: number;
}): Post[] {
  const where: string[] = [];
  const params: (string | number)[] = [opts.viewerId ?? 0];
  const status = opts.status ?? 'visible';
  if (status !== 'all') {
    where.push('p.status = ?');
    params.push(status);
  }
  if (opts.kind) {
    where.push('p.kind = ?');
    params.push(opts.kind);
  }
  if (opts.userId) {
    where.push('p.user_id = ?');
    params.push(opts.userId);
  }
  const order = opts.sort === 'top' ? 'p.score DESC, p.created_at DESC' : 'p.created_at DESC';
  return all<PostRow>(
    `SELECT p.*, u.username, v.value AS my_vote,
            (SELECT COUNT(*) FROM reports r WHERE r.target_type = 'post' AND r.target_id = p.id AND r.status = 'open') AS open_reports
     FROM posts p
     JOIN users u ON u.id = p.user_id
     LEFT JOIN votes v ON v.target_type = 'post' AND v.target_id = p.id AND v.user_id = ?
     ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
     ORDER BY ${order}
     LIMIT ? OFFSET ?`,
    ...params,
    opts.limit ?? 20,
    opts.offset ?? 0,
  ).map(mapPost);
}

export function countPosts(kind?: PostKind): number {
  return (
    get<{ n: number }>(
      `SELECT COUNT(*) AS n FROM posts WHERE status = 'visible' ${kind ? 'AND kind = ?' : ''}`,
      ...(kind ? [kind] : []),
    )?.n ?? 0
  );
}

export function getPost(id: number, viewerId?: number | null): Post | null {
  const row = get<PostRow>(
    `SELECT p.*, u.username, v.value AS my_vote
     FROM posts p JOIN users u ON u.id = p.user_id
     LEFT JOIN votes v ON v.target_type = 'post' AND v.target_id = p.id AND v.user_id = ?
     WHERE p.id = ?`,
    viewerId ?? 0,
    id,
  );
  return row ? mapPost(row) : null;
}

export function createPost(userId: number, data: { kind: PostKind; title: string; body: string; region: string | null }) {
  return run(
    'INSERT INTO posts (user_id, kind, title, body, region) VALUES (?, ?, ?, ?, ?)',
    userId,
    data.kind,
    data.title,
    data.body,
    data.region,
  ).id;
}

/** Voto idempotente: value 0 retira el voto. Devuelve la puntuación resultante. */
export function votePost(userId: number, postId: number, value: -1 | 0 | 1): number | null {
  return tx(() => {
    const post = get<{ id: number; user_id: number }>(`SELECT id, user_id FROM posts WHERE id = ? AND status = 'visible'`, postId);
    if (!post) return null;
    if (value === 0) {
      run(`DELETE FROM votes WHERE user_id = ? AND target_type = 'post' AND target_id = ?`, userId, postId);
    } else {
      run(
        `INSERT INTO votes (user_id, target_type, target_id, value) VALUES (?, 'post', ?, ?)
         ON CONFLICT(user_id, target_type, target_id) DO UPDATE SET value = excluded.value`,
        userId,
        postId,
        value,
      );
    }
    const score =
      get<{ s: number }>(`SELECT COALESCE(SUM(value), 0) AS s FROM votes WHERE target_type = 'post' AND target_id = ?`, postId)?.s ?? 0;
    run('UPDATE posts SET score = ? WHERE id = ?', score, postId);
    return score;
  });
}

/* ---------------- Comentarios ---------------- */

export interface Comment {
  id: number;
  userId: number;
  username: string;
  role: string;
  body: string;
  status: 'visible' | 'hidden' | 'removed';
  createdAt: string;
}

export function listComments(targetType: 'entry' | 'post', targetId: number, includeHidden = false): Comment[] {
  return all<{ id: number; user_id: number; username: string; role: string; body: string; status: Comment['status']; created_at: string }>(
    `SELECT c.id, c.user_id, u.username, u.role, c.body, c.status, c.created_at
     FROM comments c JOIN users u ON u.id = c.user_id
     WHERE c.target_type = ? AND c.target_id = ? ${includeHidden ? `AND c.status != 'removed'` : `AND c.status = 'visible'`}
     ORDER BY c.created_at ASC
     LIMIT 500`,
    targetType,
    targetId,
  ).map((r) => ({
    id: r.id,
    userId: r.user_id,
    username: r.username,
    role: r.role,
    body: r.body,
    status: r.status,
    createdAt: r.created_at,
  }));
}

export function createComment(userId: number, targetType: 'entry' | 'post', targetId: number, body: string): number | null {
  return tx(() => {
    const exists =
      targetType === 'post'
        ? get(`SELECT 1 FROM posts WHERE id = ? AND status = 'visible'`, targetId)
        : get(`SELECT 1 FROM entries WHERE id = ? AND status = 'published'`, targetId);
    if (!exists) return null;
    const { id } = run('INSERT INTO comments (user_id, target_type, target_id, body) VALUES (?, ?, ?, ?)', userId, targetType, targetId, body);
    if (targetType === 'post') refreshCommentCount(targetId);
    return id;
  });
}

function refreshCommentCount(postId: number) {
  run(
    `UPDATE posts SET comment_count = (SELECT COUNT(*) FROM comments WHERE target_type = 'post' AND target_id = ? AND status = 'visible') WHERE id = ?`,
    postId,
    postId,
  );
}

export function deleteOwnComment(userId: number, commentId: number): boolean {
  const c = get<{ target_type: string; target_id: number }>('SELECT target_type, target_id FROM comments WHERE id = ? AND user_id = ?', commentId, userId);
  if (!c) return false;
  run(`UPDATE comments SET status = 'removed' WHERE id = ?`, commentId);
  if (c.target_type === 'post') refreshCommentCount(c.target_id);
  return true;
}

/* ---------------- Denuncias y moderación ---------------- */

export function report(
  reporterId: number,
  targetType: 'post' | 'comment',
  targetId: number,
  reason: ReportReason,
  details: string,
): 'ok' | 'duplicate' | 'missing' {
  return tx(() => {
    const table = targetType === 'post' ? 'posts' : 'comments';
    const target = get<{ user_id: number }>(`SELECT user_id FROM ${table} WHERE id = ? AND status != 'removed'`, targetId);
    if (!target) return 'missing';
    const res = run(
      'INSERT OR IGNORE INTO reports (reporter_id, target_type, target_id, reason, details) VALUES (?, ?, ?, ?, ?)',
      reporterId,
      targetType,
      targetId,
      reason,
      details,
    );
    if (res.changes === 0) return 'duplicate';
    const open =
      get<{ n: number }>(`SELECT COUNT(*) AS n FROM reports WHERE target_type = ? AND target_id = ? AND status = 'open'`, targetType, targetId)
        ?.n ?? 0;
    if (open >= AUTO_HIDE_REPORTS) {
      run(`UPDATE ${table} SET status = 'hidden' WHERE id = ? AND status = 'visible'`, targetId);
      if (targetType === 'comment') {
        const c = get<{ target_type: string; target_id: number }>('SELECT target_type, target_id FROM comments WHERE id = ?', targetId);
        if (c?.target_type === 'post') refreshCommentCount(c.target_id);
      }
    }
    return 'ok';
  });
}

export interface ReportRow {
  id: number;
  targetType: 'post' | 'comment';
  targetId: number;
  reason: ReportReason;
  details: string;
  status: 'open' | 'resolved' | 'dismissed';
  createdAt: string;
  reporter: string | null;
  excerpt: string;
  targetStatus: string;
  author: string;
  postId: number | null;
}

export function listReports(status: 'open' | 'closed' = 'open', limit = 100): ReportRow[] {
  return all<{
    id: number;
    target_type: 'post' | 'comment';
    target_id: number;
    reason: ReportReason;
    details: string;
    status: ReportRow['status'];
    created_at: string;
    reporter: string | null;
    excerpt: string | null;
    target_status: string | null;
    author: string | null;
    post_id: number | null;
  }>(
    `SELECT r.id, r.target_type, r.target_id, r.reason, r.details, r.status, r.created_at, ru.username AS reporter,
            CASE r.target_type WHEN 'post' THEN p.title ELSE c.body END AS excerpt,
            CASE r.target_type WHEN 'post' THEN p.status ELSE c.status END AS target_status,
            CASE r.target_type WHEN 'post' THEN pu.username ELSE cu.username END AS author,
            CASE r.target_type WHEN 'post' THEN p.id WHEN 'comment' THEN (CASE c.target_type WHEN 'post' THEN c.target_id END) END AS post_id
     FROM reports r
     LEFT JOIN users ru ON ru.id = r.reporter_id
     LEFT JOIN posts p ON r.target_type = 'post' AND p.id = r.target_id
     LEFT JOIN users pu ON pu.id = p.user_id
     LEFT JOIN comments c ON r.target_type = 'comment' AND c.id = r.target_id
     LEFT JOIN users cu ON cu.id = c.user_id
     WHERE ${status === 'open' ? `r.status = 'open'` : `r.status != 'open'`}
     ORDER BY r.created_at ${status === 'open' ? 'ASC' : 'DESC'}
     LIMIT ?`,
    limit,
  ).map((r) => ({
    id: r.id,
    targetType: r.target_type,
    targetId: r.target_id,
    reason: r.reason,
    details: r.details,
    status: r.status,
    createdAt: r.created_at,
    reporter: r.reporter,
    excerpt: (r.excerpt ?? '(contenido eliminado)').slice(0, 220),
    targetStatus: r.target_status ?? 'removed',
    author: r.author ?? '—',
    postId: r.post_id,
  }));
}

export function setTargetStatus(targetType: 'post' | 'comment', targetId: number, status: 'visible' | 'hidden' | 'removed') {
  tx(() => {
    if (targetType === 'post') {
      run('UPDATE posts SET status = ?, updated_at = ? WHERE id = ?', status, new Date().toISOString(), targetId);
    } else {
      run('UPDATE comments SET status = ? WHERE id = ?', status, targetId);
      const c = get<{ target_type: string; target_id: number }>('SELECT target_type, target_id FROM comments WHERE id = ?', targetId);
      if (c?.target_type === 'post') refreshCommentCount(c.target_id);
    }
  });
}

export function closeReports(targetType: 'post' | 'comment', targetId: number, moderatorId: number, outcome: 'resolved' | 'dismissed') {
  run(
    `UPDATE reports SET status = ?, resolved_by = ?, resolved_at = ? WHERE target_type = ? AND target_id = ? AND status = 'open'`,
    outcome,
    moderatorId,
    new Date().toISOString(),
    targetType,
    targetId,
  );
}

export function communityStats(userId: number) {
  const posts = get<{ n: number; s: number }>(
    `SELECT COUNT(*) AS n, COALESCE(SUM(score), 0) AS s FROM posts WHERE user_id = ? AND status = 'visible'`,
    userId,
  );
  const comments = get<{ n: number }>(`SELECT COUNT(*) AS n FROM comments WHERE user_id = ? AND status = 'visible'`, userId);
  return { posts: posts?.n ?? 0, score: posts?.s ?? 0, comments: comments?.n ?? 0 };
}
