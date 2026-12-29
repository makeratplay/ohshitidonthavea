import { DISCLAIMER_SIZE, HERO_SIZE, layoutBoard, NOTE_SIZE } from './board-layout';

function overlaps(a: { x: number; y: number; width: number; height: number }, b: { x: number; y: number; width: number; height: number }): boolean {
  return !(a.x + a.width <= b.x || b.x + b.width <= a.x || a.y + a.height <= b.y || b.y + b.height <= a.y);
}

test('keeps the hero in the middle of a board larger than a phone screen', () => {
  const layout = layoutBoard([]);
  expect(layout.hero.width).toBe(HERO_SIZE.width);
  expect(layout.hero.x + layout.hero.width / 2).toBeCloseTo(layout.width / 2, 5);
  expect(layout.hero.y + layout.hero.height / 2).toBeCloseTo(layout.height / 2, 5);
  expect(layout.width).toBeGreaterThan(390);
  expect(layout.height).toBeGreaterThan(700);
});

test('places notes around the hero without covering it', () => {
  const items = Array.from({ length: 18 }, (_, index) => ({
    id: `note-${index + 1}`,
    ...NOTE_SIZE,
  }));
  const layout = layoutBoard(items);
  expect(layout.items).toHaveLength(18);
  for (const note of layout.items) {
    expect(overlaps(note, layout.hero)).toBe(false);
    expect(note.x).toBeGreaterThanOrEqual(0);
    expect(note.y).toBeGreaterThanOrEqual(0);
    expect(note.x + note.width).toBeLessThanOrEqual(layout.width);
    expect(note.y + note.height).toBeLessThanOrEqual(layout.height);
  }
});

test('pins the disclaimer card directly under the hero', () => {
  const layout = layoutBoard([
    { id: 'disclaimer', ...DISCLAIMER_SIZE },
    { id: 'note-1', ...NOTE_SIZE },
  ]);
  const disclaimer = layout.items.find((item) => item.id === 'disclaimer');
  expect(disclaimer).toBeDefined();
  expect(disclaimer!.x + disclaimer!.width / 2).toBeCloseTo(layout.hero.x + layout.hero.width / 2, 5);
  expect(disclaimer!.y).toBeGreaterThanOrEqual(layout.hero.y + layout.hero.height);
  expect(overlaps(disclaimer!, layout.hero)).toBe(false);
  const note = layout.items.find((item) => item.id === 'note-1');
  expect(overlaps(note!, disclaimer!)).toBe(false);
});

test('keeps a note in the same neighborhood when the board is laid out again', () => {
  const items = [
    { id: 'seed-excuse', ...NOTE_SIZE },
    { id: 'seed-alibi', ...NOTE_SIZE },
    { id: 'seed-receipt', ...NOTE_SIZE },
  ];
  const first = layoutBoard(items);
  const second = layoutBoard(items);
  expect(second.items).toEqual(first.items);
});
