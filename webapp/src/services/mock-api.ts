import { SEED_NOTES } from '@shared/seed';
import { moderateText } from '@shared/moderation';
import type {
  AdminReport,
  BoardSort,
  Contribution,
  CreateContributionRequest,
  ListContributionsResponse,
  ReactionKind,
  ReportReason,
  Statistics,
} from '@shared/types';
import { normalizePhrase, validateAuthorName, validateDiscovery, validateLocation, validatePaperStyle, validatePhrase, validateReportDetail, validateStory } from '@shared/validation';

const STORE_KEY = 'ohshitidonthavea.mock.v5';
const PAGE_SIZE = 24;

interface StoredContribution extends Contribution {
  /** Private. Kept in the sample store, omitted from board responses. */
  discoveredVia?: string;
}

interface StoredReport {
  contributionId: string;
  reason: ReportReason;
  detail?: string;
  createdAt: string;
}

interface Store {
  contributions: StoredContribution[];
  reactions: Record<string, ReactionKind[]>;
  reports: StoredReport[];
  visitDay?: string;
  visitCount: number;
}

export class ApiRequestError extends Error {
  constructor(readonly status: number, readonly code: string, message: string) {
    super(message);
  }
}

let reviewStore: Store | null = null;

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

function reviewMode(): string | null {
  if (typeof window === 'undefined') return null;
  return new URLSearchParams(window.location.search).get('review');
}

function publishedNote(partial: Omit<Contribution, 'status' | 'viewerReactions'>): StoredContribution {
  return { ...partial, status: 'published', viewerReactions: [] };
}

function publicNote(item: StoredContribution): Contribution {
  const note = { ...item };
  delete note.discoveredVia;
  return note;
}

function generatedNotes(count: number): StoredContribution[] {
  const phrases = [
    '10mm socket',
    'clamp long enough for this project',
    'good excuse for buying another tool',
    'charged battery for the other tool',
    'pencil that is not a drill bit',
    'second 5/32 hex key',
    'square that is actually square',
    'spare rivet nut',
    'quiet hour',
    'plan that survives the drive',
  ];
  return Array.from({ length: count }, (_, index) => publishedNote({
    id: `review-${index + 1}`,
    phrase: `${phrases[index % phrases.length]} ${index + 1}`,
    authorName: index % 2 === 0 ? 'Sam' : 'Jordan',
    createdAt: new Date(Date.UTC(2026, 11, 21, 20, 0, 0) - index * 3_600_000).toISOString(),
    reactions: { same: 0, oof: 0, ha: 0 },
  }));
}

function edgeNotes(): StoredContribution[] {
  return [
    publishedNote({
      id: 'edge-short',
      phrase: 'ok',
      authorName: 'Sam',
      createdAt: '2026-12-21T22:00:00.000Z',
      reactions: { same: 0, oof: 0, ha: 0 },
    }),
    publishedNote({
      id: 'edge-long',
      phrase: 'the one specific adapter that only this machine uses',
      authorName: 'Casey',
      createdAt: '2026-12-21T21:00:00.000Z',
      reactions: { same: 0, oof: 0, ha: 0 },
    }),
    publishedNote({
      id: 'edge-name',
      phrase: 'a name that barely fits on the paper',
      authorName: 'Alexandria Shopfriend Extra',
      createdAt: '2026-12-21T20:00:00.000Z',
      reactions: { same: 0, oof: 0, ha: 0 },
    }),
    publishedNote({
      id: 'edge-story',
      phrase: 'context I did not ask for',
      story: 'The drawer was labeled. The label was a suggestion. The thing I needed had already left with someone who also needed it.',
      authorName: 'Riley',
      createdAt: '2026-12-21T19:00:00.000Z',
      reactions: { same: 0, oof: 0, ha: 0 },
    }),
    publishedNote({
      id: 'edge-plain',
      phrase: 'the missing thing with no extra story',
      authorName: 'Anonymous',
      createdAt: '2026-12-21T18:00:00.000Z',
      reactions: { same: 0, oof: 0, ha: 0 },
    }),
  ];
}

function seedStore(): Store {
  return {
    contributions: SEED_NOTES.map((note) => ({ ...note, status: 'published' as const })),
    reactions: {},
    reports: [],
    visitCount: 0,
  };
}

function buildReviewStore(mode: string): Store {
  const base = seedStore();
  if (mode === 'empty') return { ...base, contributions: [] };
  if (mode === 'three') return { ...base, contributions: base.contributions.slice(0, 3) };
  if (mode === 'twenty') return { ...base, contributions: generatedNotes(20) };
  if (mode === 'hundred') return { ...base, contributions: generatedNotes(120) };
  if (mode === 'edge') return { ...base, contributions: edgeNotes() };
  return base;
}

function readStore(): Store {
  const review = reviewMode();
  if (review) {
    if (!reviewStore) reviewStore = buildReviewStore(review);
    return reviewStore;
  }
  const raw = localStorage.getItem(STORE_KEY);
  if (!raw) {
    const seeded = seedStore();
    localStorage.setItem(STORE_KEY, JSON.stringify(seeded));
    return seeded;
  }
  return JSON.parse(raw) as Store;
}

function writeStore(store: Store): void {
  if (reviewMode()) {
    reviewStore = store;
    return;
  }
  localStorage.setItem(STORE_KEY, JSON.stringify(store));
}

function published(store: Store): StoredContribution[] {
  return store.contributions.filter((item) => item.status === 'published');
}

function withViewer(store: Store, item: StoredContribution): Contribution {
  return { ...publicNote(item), viewerReactions: store.reactions[item.id] || [] };
}

function delay(ms = 180): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function encodeOffset(offset: number): string {
  return btoa(String(offset));
}

function decodeOffset(cursor: string | undefined): number {
  if (!cursor) return 0;
  const value = Number(atob(cursor));
  return Number.isFinite(value) && value >= 0 ? value : 0;
}

export async function mockList(sort: BoardSort, cursor?: string): Promise<ListContributionsResponse> {
  const review = reviewMode();
  if (review === 'loading') return new Promise(() => undefined);
  if (review === 'error') {
    await delay();
    throw new ApiRequestError(500, 'review_error', 'The board did not load.');
  }
  await delay();
  const store = readStore();
  const items = published(store).map((item) => withViewer(store, item));
  items.sort((a, b) => {
    if (sort === 'top') {
      const score = (note: Contribution) => note.reactions.same + note.reactions.oof + note.reactions.ha;
      return score(b) - score(a) || b.createdAt.localeCompare(a.createdAt);
    }
    return b.createdAt.localeCompare(a.createdAt);
  });
  const offset = decodeOffset(cursor);
  const page = items.slice(offset, offset + PAGE_SIZE);
  const next = offset + PAGE_SIZE < items.length ? encodeOffset(offset + PAGE_SIZE) : undefined;
  return { items: page, nextCursor: next };
}

export async function mockCreate(body: CreateContributionRequest): Promise<Contribution> {
  await delay();
  if (reviewMode() === 'fail-submit') {
    throw new ApiRequestError(500, 'review_fail', 'The note did not stick. Try again.');
  }
  if (body.company?.trim()) throw new ApiRequestError(400, 'rejected', 'That note cannot go on the board.');
  const phrase = validatePhrase(body.phrase);
  const story = validateStory(body.story);
  const author = validateAuthorName(body.authorName);
  const location = validateLocation(body.location);
  const paper = validatePaperStyle(body.paperStyle);
  const discovery = validateDiscovery(body.discoveredVia, body.discoveredViaOther);
  const issue = phrase.issue || story.issue || author.issue || location.issue || paper.issue || discovery.issue;
  if (issue) throw new ApiRequestError(400, 'invalid_input', issue.message);
  const moderation = moderateText(phrase.phrase, story.story, author.authorName, location.location, discovery.discoveredVia);
  if (!moderation.allowed) throw new ApiRequestError(400, 'rejected', moderation.reason || 'That note cannot go on the board.');

  const store = readStore();
  const normalized = normalizePhrase(phrase.phrase);
  if (store.contributions.some((item) => normalizePhrase(item.phrase) === normalized)) {
    throw new ApiRequestError(409, 'duplicate', 'That missing thing is already on the board.');
  }
  const contribution: StoredContribution = {
    id: crypto.randomUUID(),
    phrase: phrase.phrase,
    story: story.story,
    authorName: author.authorName,
    ...(location.location ? { location: location.location } : {}),
    ...(paper.paperStyle ? { paperStyle: paper.paperStyle } : {}),
    ...(discovery.discoveredVia ? { discoveredVia: discovery.discoveredVia } : {}),
    createdAt: new Date().toISOString(),
    reactions: { same: 0, oof: 0, ha: 0 },
    status: 'published',
    viewerReactions: [],
  };
  store.contributions.unshift(contribution);
  writeStore(store);
  return publicNote(contribution);
}

export async function mockReact(id: string, kind: ReactionKind): Promise<Contribution> {
  await delay();
  const store = readStore();
  const item = store.contributions.find((note) => note.id === id && note.status === 'published');
  if (!item) throw new ApiRequestError(404, 'not_found', 'That note is not on the board.');
  const mine = store.reactions[id] || [];
  if (mine.includes(kind)) {
    item.reactions = { ...item.reactions, [kind]: Math.max(0, item.reactions[kind] - 1) };
    store.reactions[id] = mine.filter((entry) => entry !== kind);
  } else {
    item.reactions = { ...item.reactions, [kind]: item.reactions[kind] + 1 };
    store.reactions[id] = [...mine, kind];
  }
  writeStore(store);
  return withViewer(store, item);
}

export async function mockReport(id: string, reason: ReportReason, detail?: string): Promise<void> {
  await delay();
  const note = validateReportDetail(detail);
  if (note.issue) throw new ApiRequestError(400, 'invalid_input', note.issue.message);
  const store = readStore();
  const item = store.contributions.find((entry) => entry.id === id && entry.status === 'published');
  if (!item) throw new ApiRequestError(404, 'not_found', 'That note is not on the board.');
  if (store.reports.some((report) => report.contributionId === id)) {
    throw new ApiRequestError(409, 'duplicate_report', 'You already reported that note.');
  }
  store.reports.push({ contributionId: id, reason, detail: note.detail, createdAt: new Date().toISOString() });
  if (store.reports.filter((report) => report.contributionId === id).length >= 3) item.status = 'removed';
  writeStore(store);
}

export async function mockStatistics(): Promise<Statistics> {
  await delay();
  const store = readStore();
  return { visitCount: store.visitCount, publishedCount: published(store).length };
}

export async function mockVisit(): Promise<Statistics> {
  const store = readStore();
  if (store.visitDay !== today()) {
    store.visitDay = today();
    store.visitCount += 1;
    writeStore(store);
  }
  return mockStatistics();
}

export async function mockReports(): Promise<AdminReport[]> {
  await delay();
  const store = readStore();
  return store.reports.map((report) => {
    const item = store.contributions.find((note) => note.id === report.contributionId);
    return {
      contributionId: report.contributionId,
      phrase: item?.phrase || 'Removed note',
      story: item?.story,
      authorName: item?.authorName || 'Anonymous',
      reason: report.reason,
      detail: report.detail,
      createdAt: report.createdAt,
      reportCount: store.reports.filter((entry) => entry.contributionId === report.contributionId).length,
      status: item?.status || 'removed',
    };
  });
}

export async function mockModerate(id: string, decision: 'keep' | 'remove'): Promise<Contribution> {
  await delay();
  const store = readStore();
  const item = store.contributions.find((note) => note.id === id);
  if (!item) throw new ApiRequestError(404, 'not_found', 'That note is not on the board.');
  item.status = decision === 'remove' ? 'removed' : 'published';
  if (decision === 'keep') store.reports = store.reports.filter((report) => report.contributionId !== id);
  writeStore(store);
  return publicNote(item);
}

function assertMockRemovalToken(token: string): void {
  if (!token) throw new ApiRequestError(403, 'invalid_token', 'That removal link is not valid.');
}

export async function mockPreviewRemoval(id: string, token: string): Promise<Contribution> {
  await delay();
  assertMockRemovalToken(token);
  const item = readStore().contributions.find((note) => note.id === id);
  if (!item) throw new ApiRequestError(404, 'not_found', 'That note is not on the board.');
  return publicNote(item);
}

export async function mockRemoveNote(id: string, token: string): Promise<Contribution> {
  await delay();
  assertMockRemovalToken(token);
  const store = readStore();
  const item = store.contributions.find((note) => note.id === id);
  if (!item) throw new ApiRequestError(404, 'not_found', 'That note is not on the board.');
  item.status = 'removed';
  writeStore(store);
  return publicNote(item);
}

export function resetMockBoard(): void {
  reviewStore = null;
  localStorage.removeItem(STORE_KEY);
  localStorage.removeItem('ohshitidonthavea.mock.v1');
  localStorage.removeItem('ohshitidonthavea.mock.v2');
  localStorage.removeItem('ohshitidonthavea.mock.v3');
  localStorage.removeItem('ohshitidonthavea.mock.v4');
}

export function reviewWantsPending(): boolean {
  return reviewMode() === 'pending';
}
