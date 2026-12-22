import { mockCreate, mockList, resetMockBoard } from './mock-api';

beforeEach(() => {
  resetMockBoard();
});

test('the sample board starts with notes and rejects a duplicate phrase', async () => {
  const first = await mockList('new');
  expect(first.items.length).toBeGreaterThan(5);
  await expect(mockCreate({ phrase: 'spare rivet nut' })).rejects.toThrow('already on the board');
  const created = await mockCreate({ phrase: 'a dry pencil', authorName: 'Lee' });
  expect(created.phrase).toBe('a dry pencil');
});
