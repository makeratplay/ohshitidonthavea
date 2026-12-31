import { hashId } from './note-style';

export interface Size {
  width: number;
  height: number;
}

export interface Rect extends Size {
  x: number;
  y: number;
}

export interface BoardItem extends Size {
  id: string;
}

export interface PlacedItem extends Rect {
  id: string;
}

export interface BoardLayout {
  width: number;
  height: number;
  hero: Rect;
  items: PlacedItem[];
}

export const HERO_SIZE: Size = { width: 480, height: 438 };
export const NOTE_SIZE: Size = { width: 208, height: 248 };
export const DISCLAIMER_SIZE: Size = { width: 300, height: 392 };
export const STATUS_SIZE: Size = { width: 280, height: 120 };
export const LOAD_MORE_SIZE: Size = { width: 220, height: 88 };

const GAP = 22;
const BOARD_PAD = 260;

function overlaps(a: Rect, b: Rect, gap: number): boolean {
  return !(
    a.x + a.width + gap <= b.x
    || b.x + b.width + gap <= a.x
    || a.y + a.height + gap <= b.y
    || b.y + b.height + gap <= a.y
  );
}

function tryPlace(item: BoardItem, occupied: Rect[], startAngle: number): Rect | null {
  const minRadius = Math.hypot(HERO_SIZE.width, HERO_SIZE.height) / 2 + 36;
  for (let ring = 0; ring < 90; ring += 1) {
    const radius = minRadius + ring * 34;
    const steps = Math.max(12, Math.round((Math.PI * 2 * radius) / 46));
    for (let step = 0; step < steps; step += 1) {
      const angle = startAngle + (step / steps) * Math.PI * 2;
      const rect: Rect = {
        x: Math.cos(angle) * radius - item.width / 2,
        y: Math.sin(angle) * radius * 0.9 - item.height / 2,
        width: item.width,
        height: item.height,
      };
      if (!occupied.some((other) => overlaps(rect, other, GAP))) return rect;
    }
  }
  return null;
}

export function layoutBoard(items: BoardItem[]): BoardLayout {
  const occupied: Rect[] = [{
    x: -HERO_SIZE.width / 2,
    y: -HERO_SIZE.height / 2,
    width: HERO_SIZE.width,
    height: HERO_SIZE.height,
  }];
  const placed: PlacedItem[] = [];
  const disclaimer = items.find((item) => item.id === 'disclaimer');
  const rest = items.filter((item) => item.id !== 'disclaimer');

  if (disclaimer) {
    const rect: Rect = {
      x: -disclaimer.width / 2,
      y: HERO_SIZE.height / 2 + GAP,
      width: disclaimer.width,
      height: disclaimer.height,
    };
    occupied.push(rect);
    placed.push({ id: disclaimer.id, ...rect });
  }

  for (const item of rest) {
    const hash = hashId(item.id);
    const startAngle = ((hash % 360) * Math.PI) / 180;
    const rect = tryPlace(item, occupied, startAngle) ?? {
      x: occupied.length * 24,
      y: HERO_SIZE.height / 2 + 80 + occupied.length * 18,
      width: item.width,
      height: item.height,
    };
    const jitterX = ((hash >>> 8) % 17) - 8;
    const jitterY = ((hash >>> 13) % 17) - 8;
    const jittered = { ...rect, x: rect.x + jitterX, y: rect.y + jitterY };
    const next = occupied.some((other) => overlaps(jittered, other, GAP - 6)) ? rect : jittered;
    occupied.push(next);
    placed.push({ id: item.id, ...next });
  }

  let minX = -HERO_SIZE.width / 2;
  let minY = -HERO_SIZE.height / 2;
  let maxX = HERO_SIZE.width / 2;
  let maxY = HERO_SIZE.height / 2;
  for (const item of placed) {
    minX = Math.min(minX, item.x);
    minY = Math.min(minY, item.y);
    maxX = Math.max(maxX, item.x + item.width);
    maxY = Math.max(maxY, item.y + item.height);
  }

  const shiftX = BOARD_PAD - minX;
  const shiftY = BOARD_PAD - minY;
  return {
    width: maxX - minX + BOARD_PAD * 2,
    height: maxY - minY + BOARD_PAD * 2,
    hero: {
      x: -HERO_SIZE.width / 2 + shiftX,
      y: -HERO_SIZE.height / 2 + shiftY,
      width: HERO_SIZE.width,
      height: HERO_SIZE.height,
    },
    items: placed.map((item) => ({ ...item, x: item.x + shiftX, y: item.y + shiftY })),
  };
}

export function itemMap(layout: BoardLayout): Map<string, PlacedItem> {
  return new Map(layout.items.map((item) => [item.id, item]));
}
