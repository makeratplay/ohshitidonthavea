import { DeleteCommand, QueryCommand, TransactWriteCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import type { ReportReason } from '../../../shared/types';
import { ApiError } from '../utils/errors';
import { db, tableName } from './client';
import { contributionKey, type ContributionRecord, type ReportRecord } from '../models/records';
import { getContribution, isConditionalFailure } from './contribution-repository';

const HIDE_AFTER = 3;

export async function addReport(id: string, fingerprint: string, reason: ReportReason, detail?: string): Promise<void> {
  const current = await getContribution(id);
  if (!current || current.status !== 'published') throw new ApiError(404, 'not_found', 'That note is not on the board.');
  const createdAt = new Date().toISOString();
  try {
    await db().send(new TransactWriteCommand({
      TransactItems: [
        {
          Put: {
            TableName: tableName(),
            Item: {
              pk: `CONTRIB#${id}`,
              sk: `REPORT#${fingerprint}`,
              contributionId: id,
              reason,
              detail,
              createdAt,
              fingerprint,
              gsi1pk: 'REPORTS#open',
              gsi1sk: `${createdAt}#${id}#${fingerprint}`,
            },
            ConditionExpression: 'attribute_not_exists(pk)',
          },
        },
        {
          Update: {
            TableName: tableName(),
            Key: contributionKey(id),
            UpdateExpression: 'ADD reportCount :one',
            ConditionExpression: '#status = :published',
            ExpressionAttributeNames: { '#status': 'status' },
            ExpressionAttributeValues: { ':one': 1, ':published': 'published' },
          },
        },
      ],
    }));
  } catch (error) {
    if (isConditionalFailure(error)) throw new ApiError(409, 'duplicate_report', 'You already reported that note.');
    throw error;
  }

  const updated = await getContribution(id);
  if (updated && updated.reportCount >= HIDE_AFTER && updated.status === 'published') {
    await hideContribution(updated);
  }
}

export interface OpenReport extends ReportRecord {
  phrase: string;
  story?: string;
  authorName: string;
  reportCount: number;
  status: ContributionRecord['status'];
}

export async function listOpenReports(): Promise<OpenReport[]> {
  const reports = await db().send(new QueryCommand({
    TableName: tableName(),
    IndexName: 'NewIndex',
    KeyConditionExpression: 'gsi1pk = :pk',
    ExpressionAttributeValues: { ':pk': 'REPORTS#open' },
    ScanIndexForward: false,
    Limit: 50,
  }));
  const items: OpenReport[] = [];
  for (const report of (reports.Items || []) as ReportRecord[]) {
    const contribution = await getContribution(report.contributionId);
    if (!contribution) continue;
    items.push({
      ...report,
      phrase: contribution.phrase,
      story: contribution.story,
      authorName: contribution.authorName,
      reportCount: contribution.reportCount,
      status: contribution.status,
    });
  }
  return items;
}

export async function hideContribution(record: ContributionRecord): Promise<ContributionRecord> {
  await db().send(new UpdateCommand({
    TableName: tableName(),
    Key: contributionKey(record.id),
    UpdateExpression: 'SET #status = :removed REMOVE gsi1pk, gsi1sk, gsi2pk, gsi2sk',
    ConditionExpression: '#status = :published',
    ExpressionAttributeNames: { '#status': 'status' },
    ExpressionAttributeValues: { ':removed': 'removed', ':published': 'published' },
  }));
  await db().send(new UpdateCommand({
    TableName: tableName(),
    Key: { pk: 'STATS', sk: 'GLOBAL' },
    UpdateExpression: 'ADD publishedCount :minus',
    ConditionExpression: 'publishedCount > :zero',
    ExpressionAttributeValues: { ':minus': -1, ':zero': 0 },
  }));
  const updated = await getContribution(record.id);
  if (!updated) throw new ApiError(404, 'not_found', 'That note is not on the board.');
  return updated;
}

export async function resetReportCount(contributionId: string): Promise<void> {
  await db().send(new UpdateCommand({
    TableName: tableName(),
    Key: contributionKey(contributionId),
    UpdateExpression: 'SET reportCount = :zero',
    ExpressionAttributeValues: { ':zero': 0 },
  }));
}

export async function clearReports(contributionId: string): Promise<void> {
  const reports = await db().send(new QueryCommand({
    TableName: tableName(),
    KeyConditionExpression: 'pk = :pk AND begins_with(sk, :sk)',
    ExpressionAttributeValues: { ':pk': `CONTRIB#${contributionId}`, ':sk': 'REPORT#' },
  }));
  for (const report of reports.Items || []) {
    await db().send(new DeleteCommand({
      TableName: tableName(),
      Key: { pk: report.pk, sk: report.sk },
    }));
  }
}

export async function restoreContribution(record: ContributionRecord): Promise<ContributionRecord> {
  const { scoreKey } = await import('../models/records');
  await db().send(new UpdateCommand({
    TableName: tableName(),
    Key: contributionKey(record.id),
    UpdateExpression: 'SET #status = :published, gsi1pk = :gsi1pk, gsi1sk = :gsi1sk, gsi2pk = :gsi2pk, gsi2sk = :gsi2sk, reportCount = :zero',
    ConditionExpression: '#status = :removed',
    ExpressionAttributeNames: { '#status': 'status' },
    ExpressionAttributeValues: {
      ':published': 'published',
      ':removed': 'removed',
      ':gsi1pk': 'STATUS#published',
      ':gsi1sk': `${record.createdAt}#${record.id}`,
      ':gsi2pk': 'STATUS#published',
      ':gsi2sk': scoreKey(record.reactionScore, record.createdAt, record.id),
      ':zero': 0,
    },
  }));
  await db().send(new UpdateCommand({
    TableName: tableName(),
    Key: { pk: 'STATS', sk: 'GLOBAL' },
    UpdateExpression: 'ADD publishedCount :one',
    ExpressionAttributeValues: { ':one': 1 },
  }));
  const updated = await getContribution(record.id);
  if (!updated) throw new ApiError(404, 'not_found', 'That note is not on the board.');
  return updated;
}
