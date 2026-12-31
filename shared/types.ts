import type { PaperStyle } from './paper';

export type { PaperStyle };

export type ContributionStatus = 'published' | 'removed';

export type ReactionKind = 'same' | 'oof' | 'ha';

export type ReportReason = 'spam' | 'harassment' | 'personal-info' | 'other';

export type BoardSort = 'new' | 'top';

export type DiscoverySource = 'tony-acme' | 'maker-at-play' | 'other';

export interface ReactionCounts {
  same: number;
  oof: number;
  ha: number;
}

export interface Contribution {
  id: string;
  phrase: string;
  story?: string;
  authorName: string;
  /** Optional visitor-supplied place. Shown on the bulletin board with the name. */
  location?: string;
  createdAt: string;
  reactions: ReactionCounts;
  status: ContributionStatus;
  /** Optional visitor-chosen paper. Older notes omit this and keep hash-based paper. */
  paperStyle?: PaperStyle;
  /** Client-only key so an optimistic note keeps its board position after the server assigns an id. */
  layoutId?: string;
  /** Reactions this browser has already added. Present on mock and live responses. */
  viewerReactions?: ReactionKind[];
}

export interface CreateContributionRequest {
  phrase: string;
  story?: string;
  authorName?: string;
  location?: string;
  paperStyle?: PaperStyle;
  discoveredVia?: DiscoverySource;
  discoveredViaOther?: string;
  /** Honeypot. Humans leave this empty. */
  company?: string;
}

export const DISCOVERY_SOURCES: DiscoverySource[] = ['tony-acme', 'maker-at-play', 'other'];

export const DISCOVERY_SOURCE_LABELS: Record<DiscoverySource, string> = {
  'tony-acme': "Tony's Acme Supply Co videos",
  'maker-at-play': 'Maker At Play website/video',
  other: 'Other',
};

export interface CreateContributionResponse {
  contribution: Contribution;
}

export interface ListContributionsResponse {
  items: Contribution[];
  nextCursor?: string;
}

export interface ReactRequest {
  kind: ReactionKind;
}

export interface ReactResponse {
  contribution: Contribution;
}

export interface ReportRequest {
  reason: ReportReason;
  detail?: string;
}

export interface ReportResponse {
  accepted: true;
}

export interface Statistics {
  visitCount: number;
  publishedCount: number;
}

export interface DeployVersion {
  environment: string;
  gitSha: string;
  deployedAt: string;
}

export interface VisitResponse {
  statistics: Statistics;
  counted: boolean;
}

export interface ApiErrorBody {
  error: string;
  code: string;
}

export interface AdminReport {
  contributionId: string;
  phrase: string;
  story?: string;
  authorName: string;
  reason: ReportReason;
  detail?: string;
  createdAt: string;
  reportCount: number;
  status: ContributionStatus;
}

export interface AdminReportsResponse {
  items: AdminReport[];
}

export type ModerationDecision = 'keep' | 'remove';

export interface ModerationRequest {
  decision: ModerationDecision;
}

export interface ModerationResponse {
  contribution: Contribution;
}

export const REACTION_KINDS: ReactionKind[] = ['same', 'oof', 'ha'];

export const REPORT_REASONS: ReportReason[] = ['spam', 'harassment', 'personal-info', 'other'];

export const ANONYMOUS_AUTHOR = 'Anonymous';
