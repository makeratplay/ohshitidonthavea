export interface SeedNote {
  id: string;
  phrase: string;
  story?: string;
  authorName: string;
  location?: string;
  createdAt: string;
  reactions: { same: number; oof: number; ha: number };
}

const ZERO = { same: 0, oof: 0, ha: 0 };

/** Starter notes for the local board and for the guarded production seed. */
export const SEED_NOTES: SeedNote[] = [
  {
    id: 'seed-excuse',
    phrase: 'excuse my wife will actually buy',
    story: 'I said I was getting a socket. I was not getting a socket.',
    authorName: 'Sam',
    location: 'Ohio',
    createdAt: '2026-12-21T21:44:00.000Z',
    reactions: ZERO,
  },
  {
    id: 'seed-alibi',
    phrase: 'alibi for the locked garage',
    authorName: 'Jordan',
    location: 'Austin, TX',
    createdAt: '2026-12-21T21:12:00.000Z',
    reactions: ZERO,
  },
  {
    id: 'seed-receipt',
    phrase: 'receipt that does not say novelty shop',
    story: 'The cashier asked if I wanted a bag. I wanted a new identity.',
    authorName: 'Pat',
    location: 'Canada',
    createdAt: '2026-12-21T20:40:00.000Z',
    reactions: ZERO,
  },
  {
    id: 'seed-safeword',
    phrase: 'safe word for this furniture kit',
    story: 'Page 4 said insert tab A. Tab A had other plans.',
    authorName: 'Casey',
    createdAt: '2026-12-21T19:18:00.000Z',
    reactions: ZERO,
  },
  {
    id: 'seed-foreplay',
    phrase: 'partner who still thinks this is foreplay',
    authorName: 'Lee',
    createdAt: '2026-12-21T18:05:00.000Z',
    reactions: ZERO,
  },
  {
    id: 'seed-pants',
    phrase: 'pants that survived the crawlspace',
    story: 'The crawlspace won. My dignity filed a missing persons report.',
    authorName: 'Riley',
    createdAt: '2026-12-21T16:52:00.000Z',
    reactions: ZERO,
  },
  {
    id: 'seed-hangover',
    phrase: 'hangover that ends before the in-laws arrive',
    authorName: 'Quinn',
    createdAt: '2026-12-21T15:27:00.000Z',
    reactions: ZERO,
  },
  {
    id: 'seed-ring',
    phrase: 'wedding ring I took off for the grinder',
    story: 'The grinder still has it. The marriage is negotiating.',
    authorName: 'Pat',
    createdAt: '2026-12-21T14:11:00.000Z',
    reactions: ZERO,
  },
  {
    id: 'seed-neighbor',
    phrase: 'neighbor who definitely did not hear that',
    authorName: 'Lee',
    createdAt: '2026-12-21T13:03:00.000Z',
    reactions: ZERO,
  },
  {
    id: 'seed-marriage',
    phrase: 'marriage left after the drywall argument',
    story: 'We agreed on eggshell. We did not agree on who started it.',
    authorName: 'Morgan',
    createdAt: '2026-12-21T11:46:00.000Z',
    reactions: ZERO,
  },
  {
    id: 'seed-zipper',
    phrase: 'zipper that still works after the buffet',
    authorName: 'Avery',
    createdAt: '2026-12-21T10:22:00.000Z',
    reactions: ZERO,
  },
  {
    id: 'seed-hotel',
    phrase: 'hotel key that is not in my other pants',
    story: 'The other pants are at home. This is not home.',
    authorName: 'Pat',
    createdAt: '2026-12-20T22:18:00.000Z',
    reactions: ZERO,
  },
  {
    id: 'seed-story',
    phrase: 'story that matches last night\'s story',
    authorName: 'Lee',
    createdAt: '2026-12-20T20:09:00.000Z',
    reactions: ZERO,
  },
  {
    id: 'seed-permission',
    phrase: 'permission from the person who pays the bills',
    authorName: 'Drew',
    createdAt: '2026-12-20T18:41:00.000Z',
    reactions: ZERO,
  },
  {
    id: 'seed-datenight',
    phrase: 'backup plan for date night',
    story: 'Dinner was the backup plan. The project ate dinner.',
    authorName: 'Sam',
    createdAt: '2026-12-20T16:15:00.000Z',
    reactions: ZERO,
  },
  {
    id: 'seed-ex',
    phrase: 'babysitter who is not my ex',
    authorName: 'Pat',
    createdAt: '2026-12-20T14:02:00.000Z',
    reactions: ZERO,
  },
  {
    id: 'seed-dignity',
    phrase: 'dignity after asking for the 10mm again',
    story: 'Third trip. Same aisle. The clerk now knows my name.',
    authorName: 'Lee',
    createdAt: '2026-12-20T12:28:00.000Z',
    reactions: ZERO,
  },
  {
    id: 'seed-lipstick',
    phrase: 'explanation for the lipstick on the mug',
    authorName: 'Jordan',
    createdAt: '2026-12-20T11:05:00.000Z',
    reactions: ZERO,
  },
  {
    id: 'seed-patience',
    phrase: 'patience for the last three screws and my spouse',
    authorName: 'Casey',
    createdAt: '2026-12-20T09:40:00.000Z',
    reactions: ZERO,
  },
];
