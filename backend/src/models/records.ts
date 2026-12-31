import type { Contribution, ContributionStatus, PaperStyle, ReactionCounts, ReactionKind, ReportReason } from '../../../shared/types';

export interface ContributionRecord {
  pk: string;
  sk: 'META';
  gsi1pk?: string;
  gsi1sk?: string;
  gsi2pk?: string;
  gsi2sk?: string;
  id: string;
  phrase: string;
  story?: string;
  authorName: string;
  location?: string;
  paperStyle?: PaperStyle;
  /** Private. Stored and emailed, never returned on the public board. */
  discoveredVia?: string;
  createdAt: string;
  reactions: ReactionCounts;
  reactionScore: number;
  status: ContributionStatus;
  normalizedPhrase: string;
  reportCount: number;
}

export function contributionKey(id: string): { pk: string; sk: 'META' } {
  return { pk: `CONTRIB#${id}`, sk: 'META' };
}

export function scoreKey(score: number, createdAt: string, id: string): string {
  return `${String(score).padStart(8, '0')}#${createdAt}#${id}`;
}

export function toContribution(record: ContributionRecord, viewerReactions?: ReactionKind[]): Contribution {
  return {
    id: record.id,
    phrase: record.phrase,
    story: record.story,
    authorName: record.authorName,
    location: record.location,
    paperStyle: record.paperStyle,
    createdAt: record.createdAt,
    reactions: record.reactions,
    status: record.status,
    viewerReactions,
  };
}

export interface ReportRecord {
  pk: string;
  sk: string;
  contributionId: string;
  reason: ReportReason;
  detail?: string;
  createdAt: string;
  fingerprint: string;
}
