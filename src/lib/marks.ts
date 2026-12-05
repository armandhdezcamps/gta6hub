import { all, get, run, tx } from './db';
import { mapEntry } from './content';
import { MARK_KINDS, type Entry, type MarkKind } from './types';

export interface MarkRef {
  entryId: number;
  kind: MarkKind;
}

export function isMarkKind(v: unknown): v is MarkKind {
  return typeof v === 'string' && (MARK_KINDS as readonly string[]).includes(v);
}

export function getUserMarks(userId: number): MarkRef[] {
  return all<{ entry_id: number; kind: MarkKind }>('SELECT entry_id, kind FROM marks WHERE user_id = ?', userId).map((r) => ({
    entryId: r.entry_id,
    kind: r.kind,
  }));
}

function entryExists(entryId: number) {
  return !!get(`SELECT 1 FROM entries WHERE id = ? AND status = 'published'`, entryId);
}

export function setMark(userId: number, entryId: number, kind: MarkKind, on: boolean): boolean {
  if (on) {
    if (!entryExists(entryId)) return false;
    run('INSERT OR IGNORE INTO marks (user_id, entry_id, kind) VALUES (?, ?, ?)', userId, entryId, kind);
  } else {
    run('DELETE FROM marks WHERE user_id = ? AND entry_id = ? AND kind = ?', userId, entryId, kind);
  }
  return true;
}

export function mergeMarks(userId: number, refs: MarkRef[]) {
  const valid = refs.filter((r) => Number.isInteger(r.entryId) && isMarkKind(r.kind)).slice(0, 2000);
  tx(() => {
    for (const r of valid) {
      if (entryExists(r.entryId)) {
        run('INSERT OR IGNORE INTO marks (user_id, entry_id, kind) VALUES (?, ?, ?)', userId, r.entryId, r.kind);
      }
    }
  });
}

export function markCounts(userId: number): Record<MarkKind, number> {
  const rows = all<{ kind: MarkKind; n: number }>('SELECT kind, COUNT(*) AS n FROM marks WHERE user_id = ? GROUP BY kind', userId);
  const out = { favorite: 0, visited: 0, collected: 0, completed: 0 } as Record<MarkKind, number>;
  rows.forEach((r) => (out[r.kind] = r.n));
  return out;
}

export function markedEntries(userId: number, kind: MarkKind): Entry[] {
  // Reutiliza el mapeo estándar de entradas.
  const rows = all<Parameters<typeof mapEntry>[0]>(
    `SELECT e.*, c.id AS cat_id, c.slug AS cat_slug, c.name AS cat_name,
            NULL AS m_id, NULL AS m_file, NULL AS m_mime, NULL AS m_width, NULL AS m_height,
            NULL AS m_alt, NULL AS m_credit, NULL AS m_license, NULL AS m_source_url, NULL AS author_name
     FROM marks k
     JOIN entries e ON e.id = k.entry_id AND e.status = 'published'
     LEFT JOIN categories c ON c.id = e.category_id
     WHERE k.user_id = ? AND k.kind = ?
     ORDER BY k.created_at DESC`,
    userId,
    kind,
  );
  return rows.map((r) => mapEntry(r));
}

/* -------- Checklist personal -------- */

export interface ChecklistItem {
  id: number;
  label: string;
  done: boolean;
}

export function getChecklist(userId: number): ChecklistItem[] {
  return all<{ id: number; label: string; done: number }>(
    'SELECT id, label, done FROM checklist_items WHERE user_id = ? ORDER BY done ASC, id DESC',
    userId,
  ).map((r) => ({ id: r.id, label: r.label, done: !!r.done }));
}

export function addChecklistItem(userId: number, label: string): ChecklistItem | null {
  const count = get<{ n: number }>('SELECT COUNT(*) AS n FROM checklist_items WHERE user_id = ?', userId)?.n ?? 0;
  if (count >= 300) return null;
  const { id } = run('INSERT INTO checklist_items (user_id, label) VALUES (?, ?)', userId, label);
  return { id, label, done: false };
}

export function updateChecklistItem(userId: number, id: number, done: boolean) {
  return run('UPDATE checklist_items SET done = ? WHERE id = ? AND user_id = ?', done ? 1 : 0, id, userId).changes > 0;
}

export function deleteChecklistItem(userId: number, id: number) {
  return run('DELETE FROM checklist_items WHERE id = ? AND user_id = ?', id, userId).changes > 0;
}
