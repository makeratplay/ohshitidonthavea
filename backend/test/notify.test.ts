import assert from 'node:assert/strict';
import test from 'node:test';
import { pinnedNoteEmail } from '../src/services/notify-service';

test('a pinned note email includes the phrase, name, and optional context', () => {
  const plain = pinnedNoteEmail({
    id: 'note-1',
    phrase: 'a dry pencil',
    authorName: 'Lee',
    createdAt: '2026-12-21T22:00:00.000Z',
    reactions: { same: 0, oof: 0, ha: 0 },
    status: 'published',
  });
  assert.equal(plain.subject, 'New note: a dry pencil');
  assert.match(plain.body, /Oh shit, I don't have a a dry pencil/);
  assert.match(plain.body, /Name: Lee/);
  assert.doesNotMatch(plain.body, /Context:/);

  const withStory = pinnedNoteEmail({
    id: 'note-2',
    phrase: 'the last clamp',
    story: 'The other clamp is holding lunch.',
    authorName: 'Pat',
    createdAt: '2026-12-21T22:05:00.000Z',
    reactions: { same: 0, oof: 0, ha: 0 },
    status: 'published',
  });
  assert.match(withStory.body, /Context: The other clamp is holding lunch\./);
});
