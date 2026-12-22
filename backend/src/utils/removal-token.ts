import { createHmac, timingSafeEqual } from 'node:crypto';

const TOKEN_RE = /^[0-9a-f]{64}$/i;

export function removalToken(id: string, salt: string): string {
  return createHmac('sha256', salt).update(`remove:${id}`).digest('hex');
}

export function removalTokenMatches(id: string, token: string, salt: string): boolean {
  if (!TOKEN_RE.test(token)) return false;
  const expected = Buffer.from(removalToken(id, salt), 'hex');
  const actual = Buffer.from(token, 'hex');
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export function noteIdLooksValid(id: string): boolean {
  return /^[0-9a-f-]{36}$/i.test(id) || /^seed-[a-z0-9-]+$/.test(id);
}

export function removalPageUrl(id: string, token: string): string {
  const site = (process.env.SITE_URL || 'https://ohshitidonthavea.com').replace(/\/$/, '');
  const params = new URLSearchParams({ id, token });
  return `${site}/remove?${params.toString()}`;
}
