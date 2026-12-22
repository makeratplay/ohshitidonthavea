import type { AdminReport, ModerationDecision } from '../../../shared/types';
import { ApiError } from '../utils/errors';
import { getContribution } from '../repositories/contribution-repository';
import { clearReports, hideContribution, listOpenReports, resetReportCount, restoreContribution } from '../repositories/report-repository';
import { toContribution } from '../models/records';

export async function listReports(): Promise<{ items: AdminReport[] }> {
  const rows = await listOpenReports();
  return {
    items: rows.map((row) => ({
      contributionId: row.contributionId,
      phrase: row.phrase,
      story: row.story,
      authorName: row.authorName,
      reason: row.reason,
      detail: row.detail,
      createdAt: row.createdAt,
      reportCount: row.reportCount,
      status: row.status,
    })),
  };
}

export async function moderateContribution(id: string, decision: unknown) {
  if (decision !== 'keep' && decision !== 'remove') {
    throw new ApiError(400, 'invalid_input', 'Choose keep or remove.');
  }
  const current = await getContribution(id);
  if (!current) throw new ApiError(404, 'not_found', 'That note is not on the board.');
  const chosen = decision as ModerationDecision;
  if (chosen === 'remove') {
    const updated = current.status === 'published' ? await hideContribution(current) : current;
    return toContribution(updated);
  }
  await clearReports(id);
  if (current.status === 'removed') {
    return toContribution(await restoreContribution(current));
  }
  await resetReportCount(id);
  const kept = await getContribution(id);
  return toContribution(kept || current);
}
