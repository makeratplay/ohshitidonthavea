import assert from 'node:assert/strict';
import test from 'node:test';
import { pinnedNoteEmail } from '../src/services/notify-service';
import { removalPageUrl, removalToken, removalTokenMatches } from '../src/utils/removal-token';

test('a pinned note email includes the phrase, name, optional context, location, discovery, and removal link', () => {
  process.env.SITE_URL = 'https://ohshitidonthavea.com';
  const token = removalToken('note-1', 'test-salt');
  const removeUrl = removalPageUrl('note-1', token);
  const plain = pinnedNoteEmail({
    id: 'note-1',
    phrase: 'a dry pencil',
    authorName: 'Lee',
    createdAt: '2026-12-21T22:00:00.000Z',
    reactions: { same: 0, oof: 0, ha: 0 },
    status: 'published',
  }, removeUrl);
  assert.equal(plain.subject, 'New note: a dry pencil');
  assert.match(plain.text, /Oh shit, I don't have a a dry pencil/);
  assert.match(plain.text, /Name: Lee/);
  assert.doesNotMatch(plain.text, /Context:/);
  assert.match(plain.text, /https:\/\/ohshitidonthavea.com\/remove\?id=note-1&token=/);
  assert.match(plain.html, /Open the page to remove this note/);

  const withStory = pinnedNoteEmail({
    id: 'note-2',
    phrase: 'the last clamp',
    story: 'The other clamp is holding lunch.',
    authorName: 'Pat',
    location: 'Austin, TX',
    createdAt: '2026-12-21T22:05:00.000Z',
    reactions: { same: 0, oof: 0, ha: 0 },
    status: 'published',
  }, undefined, "Tony's Acme Supply Co videos");
  assert.match(withStory.text, /Context: The other clamp is holding lunch\./);
  assert.match(withStory.text, /Location: Austin, TX/);
  assert.match(withStory.text, /Found the site via: Tony's Acme Supply Co videos/);
  assert.match(withStory.html, /Found the site via: Tony's Acme Supply Co videos/);
});

test('a removal token matches only the note it was made for', () => {
  const token = removalToken('seed-alibi', 'test-salt');
  assert.equal(removalTokenMatches('seed-alibi', token, 'test-salt'), true);
  assert.equal(removalTokenMatches('seed-receipt', token, 'test-salt'), false);
  assert.equal(removalTokenMatches('seed-alibi', 'nope', 'test-salt'), false);
});
