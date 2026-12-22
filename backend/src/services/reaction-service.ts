import { isReactionKind } from '../../../shared/validation';
import { ApiError } from '../utils/errors';
import { addReaction } from '../repositories/reaction-repository';
import { toContribution } from '../models/records';
import { enforceRateLimit } from '../repositories/rate-limit-repository';

export async function reactToContribution(id: string, kind: unknown, fingerprint: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id) && !/^seed-[a-z0-9-]+$/.test(id)) {
    throw new ApiError(400, 'invalid_input', 'That note id is not valid.');
  }
  if (!isReactionKind(kind)) throw new ApiError(400, 'invalid_input', 'Choose same, oof, or ha.');
  await enforceRateLimit(fingerprint, 'react');
  const updated = await addReaction(id, kind, fingerprint);
  return toContribution(updated, [kind]);
}
