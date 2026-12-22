import { ApiError } from '../utils/errors';
import { getContribution } from '../repositories/contribution-repository';
import { hideContribution } from '../repositories/report-repository';
import { toContribution } from '../models/records';
import { fingerprintSalt } from '../utils/fingerprint';
import { noteIdLooksValid, removalTokenMatches } from '../utils/removal-token';
import type { Contribution } from '../../../shared/types';

async function assertRemovalToken(id: string, token: unknown): Promise<void> {
  if (!noteIdLooksValid(id)) throw new ApiError(400, 'invalid_input', 'That note id is not valid.');
  if (typeof token !== 'string' || !token) throw new ApiError(400, 'invalid_input', 'That removal link is not valid.');
  const salt = await fingerprintSalt();
  if (!removalTokenMatches(id, token, salt)) {
    throw new ApiError(403, 'invalid_token', 'That removal link is not valid.');
  }
}

export async function previewRemoval(id: string, token: unknown): Promise<Contribution> {
  await assertRemovalToken(id, token);
  const current = await getContribution(id);
  if (!current) throw new ApiError(404, 'not_found', 'That note is not on the board.');
  return toContribution(current);
}

export async function removeWithToken(id: string, token: unknown): Promise<Contribution> {
  await assertRemovalToken(id, token);
  const current = await getContribution(id);
  if (!current) throw new ApiError(404, 'not_found', 'That note is not on the board.');
  if (current.status !== 'published') return toContribution(current);
  return toContribution(await hideContribution(current));
}
