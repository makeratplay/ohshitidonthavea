import { isPaperStyle, type PaperStyle } from '@shared/paper';

export type PaperKind = PaperStyle;

export type Fastener = 'pin-red' | 'pin-blue' | 'pin-green' | 'pin-black' | 'tape' | 'corners';

export interface NoteAppearance {
  paper: PaperKind;
  fastener: Fastener;
  tilt: number;
  stain: boolean;
  tear: boolean;
  curl: boolean;
  showPrefix: boolean;
}

const PAPERS: PaperKind[] = ['sticky-yellow', 'sticky-pink', 'index', 'lined', 'graph', 'kraft', 'scrap', 'sticky-blue'];
const FASTENERS: Fastener[] = ['pin-red', 'pin-blue', 'pin-green', 'pin-black', 'tape', 'corners'];

export function hashId(id: string): number {
  let hash = 2166136261;
  for (const char of id) {
    hash ^= char.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function noteAppearance(id: string, paperStyle?: string): NoteAppearance {
  const hash = hashId(id);
  const extra = hash % 11;
  return {
    paper: isPaperStyle(paperStyle) ? paperStyle : PAPERS[hash % PAPERS.length],
    fastener: FASTENERS[(hash >>> 3) % FASTENERS.length],
    tilt: ((hash >>> 6) % 5) - 2,
    stain: extra === 0,
    tear: extra === 1,
    curl: extra === 2,
    showPrefix: (hash >>> 9) % 4 === 0,
  };
}

export function relatableCount(note: { reactions: { same: number; oof: number; ha: number } }): number {
  return note.reactions.same + note.reactions.oof + note.reactions.ha;
}

export function viewerMarkedMeToo(note: { viewerReactions?: Array<'same' | 'oof' | 'ha'> }): boolean {
  return Boolean(note.viewerReactions?.includes('same'));
}

export function randomPaperStyle(random = Math.random): PaperKind {
  const choices: PaperKind[] = ['sticky-yellow', 'index', 'kraft', 'sticky-blue', 'sticky-pink', 'lined'];
  return choices[Math.floor(random() * choices.length)];
}
