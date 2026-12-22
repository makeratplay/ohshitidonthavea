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
import { normalizePhrase, validateAuthorName, validatePhrase, validateReportDetail, validateStory } from '@shared/validation';

const STORE_KEY = 'ohshitidonthavea.mock.v1';

interface StoredReport {
  contributionId: string;
  reason: ReportReason;
  detail?: string;
  createdAt: string;
}

interface Store {
  contributions: Contribution[];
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

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

function seedStore(): Store {
  return {
    contributions: SEED_NOTES.map((note) => ({ ...note, status: 'published' as const })),
    reactions: {},
    reports: [],
    visitCount: 1284,
  };
}

function readStore(): Store {
  const raw = localStorage.getItem(STORE_KEY);
  if (!raw) {
    const seeded = seedStore();
    localStorage.setItem(STORE_KEY, JSON.stringify(seeded));
    return seeded;
  }
  return JSON.parse(raw) as Store;
}

function writeStore(store: Store): void {
  localStorage.setItem(STORE_KEY, JSON.stringify(store));
}

function published(store: Store): Contribution[] {
  return store.contributions.filter((item) => item.status === 'published');
}

function withViewer(store: Store, item: Contribution): Contribution {
  return { ...item, viewerReactions: store.reactions[item.id] || [] };
}

function delay(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 180));
}

export async function mockList(sort: BoardSort): Promise<ListContributionsResponse> {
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
  return { items };
}

export async function mockCreate(body: CreateContributionRequest): Promise<Contribution> {
  await delay();
  if (body.company?.trim()) throw new ApiRequestError(400, 'rejected', 'That note cannot go on the board.');
  const phrase = validatePhrase(body.phrase);
  const story = validateStory(body.story);
  const author = validateAuthorName(body.authorName);
  const issue = phrase.issue || story.issue || author.issue;
  if (issue) throw new ApiRequestError(400, 'invalid_input', issue.message);
  const moderation = moderateText(phrase.phrase, story.story, author.authorName);
  if (!moderation.allowed) throw new ApiRequestError(400, 'rejected', moderation.reason || 'That note cannot go on the board.');

  const store = readStore();
  const normalized = normalizePhrase(phrase.phrase);
  if (store.contributions.some((item) => normalizePhrase(item.phrase) === normalized)) {
    throw new ApiRequestError(409, 'duplicate', 'That missing thing is already on the board.');
  }
  const contribution: Contribution = {
    id: crypto.randomUUID(),
    phrase: phrase.phrase,
    story: story.story,
    authorName: author.authorName,
    createdAt: new Date().toISOString(),
    reactions: { same: 0, oof: 0, ha: 0 },
    status: 'published',
    viewerReactions: [],
  };
  store.contributions.unshift(contribution);
  writeStore(store);
  return contribution;
}

export async function mockReact(id: string, kind: ReactionKind): Promise<Contribution> {
  await delay();
  const store = readStore();
  const item = store.contributions.find((note) => note.id === id && note.status === 'published');
  if (!item) throw new ApiRequestError(404, 'not_found', 'That note is not on the board.');
  const mine = store.reactions[id] || [];
  if (mine.includes(kind)) throw new ApiRequestError(409, 'duplicate_reaction', 'You already left that reaction.');
  item.reactions = { ...item.reactions, [kind]: item.reactions[kind] + 1 };
  store.reactions[id] = [...mine, kind];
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
      authorName: item?.authorName || 'someone in the shop',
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
  return item;
}

export function resetMockBoard(): void {
  localStorage.removeItem(STORE_KEY);
}
