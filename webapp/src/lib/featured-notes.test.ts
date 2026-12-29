import type { Contribution } from '@shared/types';
import { eligibleFeaturedNotes, noteCountLabel, pickFeaturedNote } from './featured-notes';

function note(partial: Partial<Contribution> & Pick<Contribution, 'id' | 'phrase'>): Contribution {
  return {
    authorName: 'Pat',
    createdAt: '2026-12-21T20:00:00.000Z',
    reactions: { same: 0, oof: 0, ha: 0 },
    status: 'published',
    ...partial,
  };
}

test('featured notes skip removed notes and keep the original phrase', () => {
  const notes = [
    note({ id: 'a', phrase: '10mm socket' }),
    note({ id: 'b', phrase: 'plan B', status: 'removed' }),
    note({ id: 'c', phrase: 'x' }),
  ];
  expect(eligibleFeaturedNotes(notes).map((item) => item.phrase)).toEqual(['10mm socket']);
});

test('the next featured note avoids the current one when alternatives exist', () => {
  const notes = [
    note({ id: 'a', phrase: '10mm socket' }),
    note({ id: 'b', phrase: 'plan B' }),
  ];
  const picked = pickFeaturedNote(notes, 'a', new Set(['a']), () => 0);
  expect(picked?.id).toBe('b');
});

test('note count wording covers empty, singular, and plural boards', () => {
  expect(noteCountLabel(0)).toBe('Be the first to pin something.');
  expect(noteCountLabel(1)).toBe('1 missing thing and counting.');
  expect(noteCountLabel(19)).toBe('19 missing things and counting.');
});
