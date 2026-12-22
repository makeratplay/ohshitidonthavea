import { collapseWhitespace } from './validation';

/**
 * Public-board filter. The site's own name uses "shit", so ordinary shop
 * language is allowed. Slurs, sexual content involving minors, threats, and
 * doxxing are not.
 */
const BLOCKED = [
  'nigger',
  'nigga',
  'faggot',
  'retard',
  'kike',
  'spic',
  'chink',
  'tranny',
  'rape',
  'rapist',
  'child porn',
  'childporn',
  'kill yourself',
  'kys',
  'i will kill',
  'home address',
];

export interface ModerationResult {
  allowed: boolean;
  reason?: string;
}

function folded(value: string): string {
  return collapseWhitespace(value)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function moderateText(...parts: Array<string | undefined>): ModerationResult {
  const text = folded(parts.filter(Boolean).join(' '));
  if (!text) return { allowed: true };
  for (const term of BLOCKED) {
    const needle = folded(term).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (new RegExp(`(?:^|\\s)${needle}(?:\\s|$)`).test(text)) {
      return { allowed: false, reason: 'That note cannot go on the board.' };
    }
  }
  return { allowed: true };
}
