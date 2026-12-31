import { mockCreate, mockList, mockReact, resetMockBoard } from './mock-api';

beforeEach(() => {
  resetMockBoard();
});

test('the sample board starts with notes and rejects a duplicate phrase', async () => {
  const first = await mockList('new');
  expect(first.items.length).toBeGreaterThan(5);
  await expect(mockCreate({ phrase: 'alibi for the locked garage' })).rejects.toThrow('already on the board');
  const created = await mockCreate({
    phrase: 'a dry pencil',
    authorName: 'Lee',
    location: 'Ohio',
    paperStyle: 'kraft',
    discoveredVia: 'tony-acme',
  });
  expect(created.phrase).toBe('a dry pencil');
  expect(created.paperStyle).toBe('kraft');
  expect(created.location).toBe('Ohio');
  expect(created).not.toHaveProperty('discoveredVia');
  const listed = await mockList('new');
  expect(listed.items.find((item) => item.id === created.id)?.location).toBe('Ohio');
  expect(listed.items.find((item) => item.id === created.id)).not.toHaveProperty('discoveredVia');
  await expect(mockCreate({ phrase: 'a spare clamp', paperStyle: 'neon' as never })).rejects.toThrow('Pick one of the papers');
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
