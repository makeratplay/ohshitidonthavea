import { isPaperStyle, type PaperStyle } from './paper';
import {
  ANONYMOUS_AUTHOR,
  DISCOVERY_SOURCE_LABELS,
  DISCOVERY_SOURCES,
  REACTION_KINDS,
  REPORT_REASONS,
  type DiscoverySource,
  type ReactionKind,
  type ReportReason,
} from './types';

export const PHRASE_MIN = 2;
export const PHRASE_MAX = 72;
export const STORY_MAX = 240;
export const NAME_MAX = 32;
export const LOCATION_MAX = 48;
export const DISCOVERY_OTHER_MAX = 80;
export const REPORT_DETAIL_MAX = 200;

const URL_RE = /https?:\/\/|www\./i;
const EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
const PHONE_RE = /(?:\+?\d[\d\s().-]{7,}\d)/;
const PHRASE_CHARS = /^[\p{L}\p{N}][\p{L}\p{N}\s'’.,!?&/+-]*$/u;
const NAME_CHARS = /^[\p{L}][\p{L}\s'’-]*$/u;
const LOCATION_CHARS = /^[\p{L}\p{N}][\p{L}\p{N}\s'’.,/-]*$/u;

export interface FieldIssue {
  field: string;
  message: string;
}

export function collapseWhitespace(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}

export function normalizePhrase(phrase: string): string {
  return collapseWhitespace(phrase)
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function contactIssue(value: string, field: string): FieldIssue | null {
  if (URL_RE.test(value) || EMAIL_RE.test(value) || PHONE_RE.test(value)) {
    return { field, message: 'Leave links, email addresses, and phone numbers off the board.' };
  }
  return null;
}

export function validatePhrase(raw: unknown): { phrase: string; issue?: FieldIssue } {
  if (typeof raw !== 'string') return { phrase: '', issue: { field: 'phrase', message: 'Name the thing you do not have.' } };
  const phrase = collapseWhitespace(raw);
  if (phrase.length < PHRASE_MIN) return { phrase, issue: { field: 'phrase', message: 'Give the missing thing a few letters at least.' } };
  if (phrase.length > PHRASE_MAX) return { phrase, issue: { field: 'phrase', message: `Keep it to ${PHRASE_MAX} characters.` } };
  const contact = contactIssue(phrase, 'phrase');
  if (contact) return { phrase, issue: contact };
  if (!PHRASE_CHARS.test(phrase)) return { phrase, issue: { field: 'phrase', message: 'Use letters, numbers, and ordinary punctuation.' } };
  return { phrase };
}

export function validateStory(raw: unknown): { story?: string; issue?: FieldIssue } {
  if (raw === undefined || raw === null || raw === '') return {};
  if (typeof raw !== 'string') return { issue: { field: 'story', message: 'The note has to be text.' } };
  const story = collapseWhitespace(raw);
  if (!story) return {};
  if (story.length > STORY_MAX) return { story, issue: { field: 'story', message: `Keep the note to ${STORY_MAX} characters.` } };
  const contact = contactIssue(story, 'story');
  if (contact) return { story, issue: contact };
  return { story };
}

export function validateAuthorName(raw: unknown): { authorName: string; issue?: FieldIssue } {
  if (raw === undefined || raw === null || raw === '') return { authorName: ANONYMOUS_AUTHOR };
  if (typeof raw !== 'string') return { authorName: ANONYMOUS_AUTHOR, issue: { field: 'authorName', message: 'The name has to be text.' } };
  const authorName = collapseWhitespace(raw);
  if (!authorName) return { authorName: ANONYMOUS_AUTHOR };
  if (authorName.length > NAME_MAX) return { authorName, issue: { field: 'authorName', message: `Keep the name to ${NAME_MAX} characters.` } };
  if (!NAME_CHARS.test(authorName)) return { authorName, issue: { field: 'authorName', message: 'Use a short name, with letters only.' } };
  return { authorName };
}

export function validatePaperStyle(raw: unknown): { paperStyle?: PaperStyle; issue?: FieldIssue } {
  if (raw === undefined || raw === null || raw === '') return {};
  if (!isPaperStyle(raw)) {
    return { issue: { field: 'paperStyle', message: 'Pick one of the papers on the stack.' } };
  }
  return { paperStyle: raw };
}

export function validateLocation(raw: unknown): { location?: string; issue?: FieldIssue } {
  if (raw === undefined || raw === null || raw === '') return {};
  if (typeof raw !== 'string') return { issue: { field: 'location', message: 'The location has to be text.' } };
  const location = collapseWhitespace(raw);
  if (!location) return {};
  if (location.length > LOCATION_MAX) {
    return { location, issue: { field: 'location', message: `Keep the location to ${LOCATION_MAX} characters.` } };
  }
  const contact = contactIssue(location, 'location');
  if (contact) return { location, issue: contact };
  if (!LOCATION_CHARS.test(location)) {
    return { location, issue: { field: 'location', message: 'Use a short place name, with letters and numbers.' } };
  }
  return { location };
}

export function isDiscoverySource(value: unknown): value is DiscoverySource {
  return typeof value === 'string' && (DISCOVERY_SOURCES as string[]).includes(value);
}

export function validateDiscovery(source: unknown, other: unknown): { discoveredVia?: string; issue?: FieldIssue } {
  if (source === undefined || source === null || source === '') return {};
  if (!isDiscoverySource(source)) {
    return { issue: { field: 'discoveredVia', message: 'Pick how you found the site, or leave it blank.' } };
  }
  if (source !== 'other') return { discoveredVia: DISCOVERY_SOURCE_LABELS[source] };
  if (other === undefined || other === null || other === '') {
    return { issue: { field: 'discoveredViaOther', message: 'Tell us how you found the site.' } };
  }
  if (typeof other !== 'string') {
    return { issue: { field: 'discoveredViaOther', message: 'That answer has to be text.' } };
  }
  const discoveredVia = collapseWhitespace(other);
  if (!discoveredVia) return { issue: { field: 'discoveredViaOther', message: 'Tell us how you found the site.' } };
  if (discoveredVia.length > DISCOVERY_OTHER_MAX) {
    return { discoveredVia, issue: { field: 'discoveredViaOther', message: `Keep that to ${DISCOVERY_OTHER_MAX} characters.` } };
  }
  const contact = contactIssue(discoveredVia, 'discoveredViaOther');
  if (contact) return { discoveredVia, issue: contact };
  return { discoveredVia };
}

export function isReactionKind(value: unknown): value is ReactionKind {
  return typeof value === 'string' && (REACTION_KINDS as string[]).includes(value);
}

export function isReportReason(value: unknown): value is ReportReason {
  return typeof value === 'string' && (REPORT_REASONS as string[]).includes(value);
}

export function validateReportDetail(raw: unknown): { detail?: string; issue?: FieldIssue } {
  if (raw === undefined || raw === null || raw === '') return {};
  if (typeof raw !== 'string') return { issue: { field: 'detail', message: 'The report note has to be text.' } };
  const detail = collapseWhitespace(raw);
  if (!detail) return {};
  if (detail.length > REPORT_DETAIL_MAX) return { detail, issue: { field: 'detail', message: `Keep the report note to ${REPORT_DETAIL_MAX} characters.` } };
  return { detail };
}
