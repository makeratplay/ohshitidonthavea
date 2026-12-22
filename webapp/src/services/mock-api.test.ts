import { mockCreate, mockList, mockReact, resetMockBoard } from './mock-api';

beforeEach(() => {
  resetMockBoard();
});

test('the sample board starts with notes and rejects a duplicate phrase', async () => {
  const first = await mockList('new');
  expect(first.items.length).toBeGreaterThan(5);
  await expect(mockCreate({ phrase: 'alibi for the locked garage' })).rejects.toThrow('already on the board');
  const created = await mockCreate({ phrase: 'a dry pencil', authorName: 'Lee' });
  expect(created.phrase).toBe('a dry pencil');
});

test('a visitor can undo Me too without losing the note', async () => {
  const first = await mockList('new');
  const note = first.items[0];
  const marked = await mockReact(note.id, 'same');
  expect(marked.reactions.same).toBe(1);
  const undone = await mockReact(note.id, 'same');
  expect(undone.reactions.same).toBe(0);
  expect(undone.viewerReactions).toEqual([]);
});
