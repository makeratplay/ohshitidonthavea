import { readStatistics, recordVisit } from '../repositories/statistics-repository';
import { enforceRateLimit } from '../repositories/rate-limit-repository';

export async function getStatistics() {
  return readStatistics();
}

export async function visit(fingerprint: string) {
  await enforceRateLimit(fingerprint, 'visit');
  return recordVisit(fingerprint);
}
