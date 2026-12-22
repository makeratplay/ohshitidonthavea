export interface SeedNote {
  id: string;
  phrase: string;
  story?: string;
  authorName: string;
  createdAt: string;
  reactions: { same: number; oof: number; ha: number };
}

/** Starter notes for the local board and for the guarded production seed. */
export const SEED_NOTES: SeedNote[] = [
  {
    id: 'seed-backup',
    phrase: 'backup of the backup',
    story: 'The first copy was on the laptop. The laptop is in the trailer. The trailer is locked.',
    authorName: 'props crew',
    createdAt: '2026-12-18T16:04:00.000Z',
    reactions: { same: 14, oof: 9, ha: 3 },
  },
  {
    id: 'seed-hex',
    phrase: 'second 5/32 hex key',
    story: 'One is in the bit case. The other one has opinions about where it lives.',
    authorName: 'someone in the shop',
    createdAt: '2026-12-18T18:22:00.000Z',
    reactions: { same: 21, oof: 4, ha: 11 },
  },
  {
    id: 'seed-plan',
    phrase: 'plan that survives the drive',
    story: 'Setup looked fine on the bench. The wind had a different drawing.',
    authorName: 'props crew',
    createdAt: '2026-12-19T01:10:00.000Z',
    reactions: { same: 8, oof: 16, ha: 6 },
  },
  {
    id: 'seed-square',
    phrase: 'square that is actually square',
    story: 'Checked it against the frame. The frame lost. Then I checked the square.',
    authorName: 'Pat',
    createdAt: '2026-12-19T14:40:00.000Z',
    reactions: { same: 11, oof: 7, ha: 13 },
  },
  {
    id: 'seed-tape',
    phrase: 'label maker with tape still in it',
    story: 'Every bin is labeled. The labels say the tape is somewhere else.',
    authorName: 'someone in the shop',
    createdAt: '2026-12-19T20:05:00.000Z',
    reactions: { same: 19, oof: 2, ha: 15 },
  },
  {
    id: 'seed-rivet',
    phrase: 'spare rivet nut',
    story: 'The last one spun. The spare was a theory.',
    authorName: 'Lee',
    createdAt: '2026-12-20T02:18:00.000Z',
    reactions: { same: 6, oof: 12, ha: 2 },
  },
  {
    id: 'seed-quiet',
    phrase: 'quiet hour',
    story: 'The compressor, the radio, and three people who all need the same outlet.',
    authorName: 'someone in the shop',
    createdAt: '2026-12-20T15:33:00.000Z',
    reactions: { same: 17, oof: 5, ha: 4 },
  },
  {
    id: 'seed-clue',
    phrase: 'clue, but I have a drill',
    story: 'The hole is in the right place. The reason for the hole is still under discussion.',
    authorName: 'Jordan',
    createdAt: '2026-12-20T19:47:00.000Z',
    reactions: { same: 4, oof: 3, ha: 22 },
  },
  {
    id: 'seed-bungee',
    phrase: 'bungee cords I meant to bring',
    story: 'The spears were ready. The cords stayed on the hook by the door.',
    authorName: 'props crew',
    createdAt: '2026-12-20T23:12:00.000Z',
    reactions: { same: 13, oof: 10, ha: 5 },
  },
  {
    id: 'seed-pencil',
    phrase: 'pencil that is not a drill bit',
    story: 'Marked the cut. The mark is now a very small hole.',
    authorName: 'someone in the shop',
    createdAt: '2026-12-21T13:08:00.000Z',
    reactions: { same: 9, oof: 6, ha: 18 },
  },
  {
    id: 'seed-battery',
    phrase: 'charged battery for the other tool',
    story: 'Both chargers are blinking. Neither battery is the one I grabbed.',
    authorName: 'Sam',
    createdAt: '2026-12-21T16:55:00.000Z',
    reactions: { same: 24, oof: 8, ha: 3 },
  },
  {
    id: 'seed-excuse',
    phrase: 'excuse that is not the wind',
    story: 'Two props went over in prelims. Finals, we held them. The wind is still undefeated.',
    authorName: 'props crew',
    createdAt: '2026-12-21T21:30:00.000Z',
    reactions: { same: 7, oof: 11, ha: 9 },
  },
];
