import { randomUUID } from 'node:crypto';
import { moderateText } from '../../../shared/moderation';
import type { BoardSort, CreateContributionRequest, ListContributionsResponse } from '../../../shared/types';
import { normalizePhrase, validateAuthorName, validateDiscovery, validateLocation, validatePaperStyle, validatePhrase, validateStory } from '../../../shared/validation';
import { ApiError } from '../utils/errors';
import { listPublished, publishedRecord, putContribution } from '../repositories/contribution-repository';
import { toContribution } from '../models/records';
import { enforceRateLimit } from '../repositories/rate-limit-repository';
import { notifyPinnedNote } from './notify-service';

export async function listContributions(sort: BoardSort, cursor: string | undefined): Promise<ListContributionsResponse> {
  const page = await listPublished(sort, cursor, 24);
  return { items: page.items.map((item) => toContribution(item)), nextCursor: page.nextCursor };
}

export async function createContribution(body: CreateContributionRequest, fingerprint: string) {
  if (typeof body.company === 'string' && body.company.trim()) {
    throw new ApiError(400, 'rejected', 'That note cannot go on the board.');
  }
  const phrase = validatePhrase(body.phrase);
  const story = validateStory(body.story);
  const author = validateAuthorName(body.authorName);
  const location = validateLocation(body.location);
  const paper = validatePaperStyle(body.paperStyle);
  const discovery = validateDiscovery(body.discoveredVia, body.discoveredViaOther);
  const issue = phrase.issue || story.issue || author.issue || location.issue || paper.issue || discovery.issue;
  if (issue) throw new ApiError(400, 'invalid_input', issue.message);

  const moderation = moderateText(phrase.phrase, story.story, author.authorName, location.location, discovery.discoveredVia);
  if (!moderation.allowed) throw new ApiError(400, 'rejected', moderation.reason || 'That note cannot go on the board.');

  await enforceRateLimit(fingerprint, 'contribute');

  const record = publishedRecord({
    id: randomUUID(),
    phrase: phrase.phrase,
    story: story.story,
    authorName: author.authorName,
    ...(location.location ? { location: location.location } : {}),
    ...(paper.paperStyle ? { paperStyle: paper.paperStyle } : {}),
    ...(discovery.discoveredVia ? { discoveredVia: discovery.discoveredVia } : {}),
    createdAt: new Date().toISOString(),
    reactions: { same: 0, oof: 0, ha: 0 },
    normalizedPhrase: normalizePhrase(phrase.phrase),
  });
  await putContribution(record);
  const contribution = toContribution(record);
  await notifyPinnedNote(contribution, discovery.discoveredVia);
  return contribution;
}
