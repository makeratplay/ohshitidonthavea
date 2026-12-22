export interface SeedNote {
  id: string;
  phrase: string;
  story?: string;
  authorName: string;
  createdAt: string;
  reactions: { same: number; oof: number; ha: number };
}

const ZERO = { same: 0, oof: 0, ha: 0 };

/** Starter notes for the local board and for the guarded production seed. */
export const SEED_NOTES: SeedNote[] = [
  {
    id: 'seed-socket',
    phrase: '10mm socket',
    authorName: 'Michael',
    createdAt: '2026-12-21T22:10:00.000Z',
    reactions: ZERO,
  },
  {
    id: 'seed-clamp',
    phrase: 'clamp long enough for this project',
    authorName: 'Michael',
    createdAt: '2026-12-21T21:44:00.000Z',
    reactions: ZERO,
  },
  {
    id: 'seed-excuse',
    phrase: 'good excuse for buying another tool',
    authorName: 'Maker at Play',
    createdAt: '2026-12-21T21:12:00.000Z',
    reactions: ZERO,
  },
  {
    id: 'seed-battery',
    phrase: 'charged battery for the other tool',
    story: 'Both chargers are blinking. Neither battery is the one I grabbed.',
    authorName: 'Michael',
    createdAt: '2026-12-21T20:40:00.000Z',
    reactions: ZERO,
  },
  {
    id: 'seed-pencil',
    phrase: 'pencil that is not a drill bit',
    authorName: 'Maker at Play',
    createdAt: '2026-12-21T19:18:00.000Z',
    reactions: ZERO,
  },
  {
    id: 'seed-hex',
    phrase: 'second 5/32 hex key',
    authorName: 'Michael',
    createdAt: '2026-12-21T18:05:00.000Z',
    reactions: ZERO,
  },
  {
    id: 'seed-square',
    phrase: 'square that is actually square',
    authorName: 'Maker at Play',
    createdAt: '2026-12-21T16:52:00.000Z',
    reactions: ZERO,
  },
  {
    id: 'seed-tape',
    phrase: 'label maker with tape still in it',
    authorName: 'Michael',
    createdAt: '2026-12-21T15:27:00.000Z',
    reactions: ZERO,
  },
  {
    id: 'seed-rivet',
    phrase: 'spare rivet nut',
    authorName: 'Maker at Play',
    createdAt: '2026-12-21T14:11:00.000Z',
    reactions: ZERO,
  },
  {
    id: 'seed-quiet',
    phrase: 'quiet hour',
    authorName: 'Michael',
    createdAt: '2026-12-21T13:03:00.000Z',
    reactions: ZERO,
  },
  {
    id: 'seed-plan',
    phrase: 'plan that survives the drive',
    authorName: 'Maker at Play',
    createdAt: '2026-12-21T11:46:00.000Z',
    reactions: ZERO,
  },
  {
    id: 'seed-backup',
    phrase: 'backup of the backup',
    authorName: 'Michael',
    createdAt: '2026-12-21T10:22:00.000Z',
    reactions: ZERO,
  },
  {
    id: 'seed-bungee',
    phrase: 'bungee cords I meant to bring',
    authorName: 'Maker at Play',
    createdAt: '2026-12-20T22:18:00.000Z',
    reactions: ZERO,
  },
  {
    id: 'seed-bit',
    phrase: 'bit that matches the screw I already started',
    authorName: 'Michael',
    createdAt: '2026-12-20T20:09:00.000Z',
    reactions: ZERO,
  },
  {
    id: 'seed-level',
    phrase: 'level that agrees with the other level',
    authorName: 'Maker at Play',
    createdAt: '2026-12-20T18:41:00.000Z',
    reactions: ZERO,
  },
  {
    id: 'seed-glue',
    phrase: 'glue that is still glue',
    authorName: 'Michael',
    createdAt: '2026-12-20T16:15:00.000Z',
    reactions: ZERO,
  },
  {
    id: 'seed-washer',
    phrase: 'washer that is not in the magnetic tray forever',
    authorName: 'Maker at Play',
    createdAt: '2026-12-20T14:02:00.000Z',
    reactions: ZERO,
  },
  {
    id: 'seed-manual',
    phrase: 'manual I swore I would not need',
    authorName: 'Michael',
    createdAt: '2026-12-20T12:28:00.000Z',
    reactions: ZERO,
  },
  {
    id: 'seed-coffee',
    phrase: 'coffee that is still hot',
    authorName: 'Maker at Play',
    createdAt: '2026-12-20T11:05:00.000Z',
    reactions: ZERO,
  },
  {
    id: 'seed-patience',
    phrase: 'patience for the last three screws',
    authorName: 'Michael',
    createdAt: '2026-12-20T09:40:00.000Z',
    reactions: ZERO,
  },
];
