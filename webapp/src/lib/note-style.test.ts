import { noteAppearance } from './note-style';

test('a stored paper style wins over the hash-based paper', () => {
  const hashed = noteAppearance('seed-excuse');
  const chosen = noteAppearance('seed-excuse', 'kraft');
  expect(chosen.paper).toBe('kraft');
  expect(chosen.fastener).toBe(hashed.fastener);
  expect(chosen.tilt).toBe(hashed.tilt);
});

test('older notes without a paper style still get a paper from the existing set', () => {
  const look = noteAppearance('seed-excuse');
  expect(look.paper).toBeTruthy();
  expect(noteAppearance('seed-excuse', 'not-a-paper').paper).toBe(look.paper);
});
