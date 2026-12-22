import { moderateText } from '../../../shared/moderation';
import { isReportReason, validateReportDetail } from '../../../shared/validation';
import { ApiError } from '../utils/errors';
import { addReport } from '../repositories/report-repository';
import { enforceRateLimit } from '../repositories/rate-limit-repository';

export async function reportContribution(id: string, reason: unknown, detail: unknown, fingerprint: string) {
  if (!isReportReason(reason)) throw new ApiError(400, 'invalid_input', 'Choose a reason for the report.');
  const note = validateReportDetail(detail);
  if (note.issue) throw new ApiError(400, 'invalid_input', note.issue.message);
  if (note.detail && !moderateText(note.detail).allowed) {
    throw new ApiError(400, 'rejected', 'That report note cannot be saved.');
  }
  await enforceRateLimit(fingerprint, 'report');
  await addReport(id, fingerprint, reason, note.detail);
  return { accepted: true as const };
}
