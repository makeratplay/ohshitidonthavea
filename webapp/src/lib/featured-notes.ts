import type { Contribution } from '@shared/types';
import { PHRASE_MAX, PHRASE_MIN } from '@shared/validation';

export const FEATURED_FALLBACK_PHRASE = '10mm socket.';
export const FEATURED_ROTATE_MS = 7000;
export const FEATURED_FADE_MS = 300;

export function eligibleFeaturedNotes(notes: Contribution[]): Contribution[] {
  return notes.filter((note) => (
    note.status === 'published'
    && note.phrase.trim().length >= PHRASE_MIN
    && note.phrase.length <= PHRASE_MAX
  ));
}

export function pickFeaturedNote(
  eligible: Contribution[],
  currentId: string | null,
  seen: ReadonlySet<string>,
  random: () => number = Math.random,
): Contribution | null {
  if (!eligible.length) return null;
  const unseen = eligible.filter((note) => !seen.has(note.id) && note.id !== currentId);
  const unused = unseen.length ? unseen : eligible.filter((note) => note.id !== currentId);
  const pool = unused.length ? unused : eligible;
  return pool[Math.floor(random() * pool.length)] ?? pool[0];
}

export function noteCountLabel(count: number | null): string {
  if (count === null) return 'Counting the missing things…';
  if (count <= 0) return 'Be the first to pin something.';
  if (count === 1) return '1 missing thing and counting.';
  return `${count.toLocaleString()} missing things and counting.`;
}
