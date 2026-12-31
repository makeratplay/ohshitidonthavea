import assert from 'node:assert/strict';
import test from 'node:test';
import { moderateText } from '../../shared/moderation';
import { normalizePhrase, validateAuthorName, validateDiscovery, validateLocation, validatePaperStyle, validatePhrase, validateStory } from '../../shared/validation';
import { decodeCursor, encodeCursor } from '../src/repositories/contribution-repository';

test('phrase validation accepts a shop sentence and rejects contact details', () => {
  assert.equal(validatePhrase('  spare rivet nut ').phrase, 'spare rivet nut');
  assert.equal(validatePhrase('x').issue?.field, 'phrase');
  assert.match(validatePhrase('see https://example.com').issue?.message || '', /links/);
  assert.match(validatePhrase('mail me at pat@example.com').issue?.message || '', /email/);
});

test('story and name rules stay short and optional', () => {
  assert.deepEqual(validateStory(''), {});
  assert.equal(validateStory('a'.repeat(241)).issue?.field, 'story');
  assert.equal(validateAuthorName('').authorName, 'Anonymous');
  assert.equal(validateAuthorName('Lee').authorName, 'Lee');
  assert.equal(validateAuthorName('Lee 2').issue?.field, 'authorName');
});

test('location is optional and stays short', () => {
  assert.deepEqual(validateLocation(''), {});
  assert.equal(validateLocation('  Austin, TX ').location, 'Austin, TX');
  assert.equal(validateLocation('a'.repeat(49)).issue?.field, 'location');
  assert.match(validateLocation('see https://example.com').issue?.message || '', /links/);
});

test('discovery is optional, stored as a readable answer, and requires Other text', () => {
  assert.deepEqual(validateDiscovery(undefined, undefined), {});
  assert.equal(validateDiscovery('tony-acme', '').discoveredVia, "Tony's Acme Supply Co videos");
  assert.equal(validateDiscovery('maker-at-play', '').discoveredVia, 'Maker At Play website/video');
  assert.equal(validateDiscovery('other', 'a friend').discoveredVia, 'a friend');
  assert.equal(validateDiscovery('other', '').issue?.field, 'discoveredViaOther');
  assert.equal(validateDiscovery('newsletter', '').issue?.field, 'discoveredVia');
});

test('paper style is optional and must be one of the known papers', () => {
  assert.deepEqual(validatePaperStyle(undefined), {});
  assert.equal(validatePaperStyle('kraft').paperStyle, 'kraft');
  assert.equal(validatePaperStyle('neon-gradient').issue?.field, 'paperStyle');
  assert.equal(validatePaperStyle('url(#hack)').issue?.field, 'paperStyle');
});

test('duplicate phrases normalize punctuation and case', () => {
  assert.equal(normalizePhrase("Second 5/32 hex key!"), normalizePhrase('second 5 32 hex key'));
});

test('moderation allows the site voice and blocks a slur', () => {
  assert.equal(moderateText('oh shit, I do not have a clamp').allowed, true);
  assert.equal(moderateText('a grape from the shop').allowed, true);
  assert.equal(moderateText('kill yourself').allowed, false);
});

test('cursors round-trip and reject junk', () => {
  const cursor = encodeCursor({ pk: 'CONTRIB#1', sk: 'META' });
  assert.deepEqual(decodeCursor(cursor), { pk: 'CONTRIB#1', sk: 'META' });
  assert.throws(() => decodeCursor('not-a-cursor'));
});
