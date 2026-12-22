import { GetCommand, QueryCommand, TransactWriteCommand } from '@aws-sdk/lib-dynamodb';
import { ApiError } from '../utils/errors';
import { db, tableName } from './client';
import { contributionKey, scoreKey, type ContributionRecord } from '../models/records';
import type { BoardSort } from '../../../shared/types';

export function encodeCursor(key: Record<string, unknown> | undefined): string | undefined {
  if (!key) return undefined;
  return Buffer.from(JSON.stringify(key), 'utf8').toString('base64url');
}

export function decodeCursor(cursor: string | undefined): Record<string, unknown> | undefined {
  if (!cursor) return undefined;
  try {
    const parsed = JSON.parse(Buffer.from(cursor, 'base64url').toString('utf8'));
    if (!parsed || typeof parsed !== 'object') throw new Error('bad cursor');
    return parsed as Record<string, unknown>;
  } catch {
    throw new ApiError(400, 'invalid_cursor', 'That page of notes is no longer available.');
  }
}

export async function getContribution(id: string): Promise<ContributionRecord | undefined> {
  const result = await db().send(new GetCommand({ TableName: tableName(), Key: contributionKey(id) }));
  return result.Item as ContributionRecord | undefined;
}

export async function listPublished(sort: BoardSort, cursor: string | undefined, limit: number) {
  const index = sort === 'top' ? 'TopIndex' : 'NewIndex';
  const partition = sort === 'top' ? 'gsi2pk' : 'gsi1pk';
  const result = await db().send(new QueryCommand({
    TableName: tableName(),
    IndexName: index,
    KeyConditionExpression: `${partition} = :pk`,
    ExpressionAttributeValues: { ':pk': 'STATUS#published' },
    ScanIndexForward: false,
    Limit: limit,
    ExclusiveStartKey: decodeCursor(cursor),
  }));
  return {
    items: (result.Items || []) as ContributionRecord[],
    nextCursor: encodeCursor(result.LastEvaluatedKey as Record<string, unknown> | undefined),
  };
}

export async function putContribution(record: ContributionRecord): Promise<void> {
  try {
    await db().send(new TransactWriteCommand({
      TransactItems: [
        {
          Put: {
            TableName: tableName(),
            Item: { pk: `DEDUPE#${record.normalizedPhrase}`, sk: 'PHRASE', contributionId: record.id },
            ConditionExpression: 'attribute_not_exists(pk)',
          },
        },
        {
          Put: {
            TableName: tableName(),
            Item: record,
            ConditionExpression: 'attribute_not_exists(pk)',
          },
        },
        {
          Update: {
            TableName: tableName(),
            Key: { pk: 'STATS', sk: 'GLOBAL' },
            UpdateExpression: 'ADD publishedCount :one, visitCount :zero',
            ExpressionAttributeValues: { ':one': 1, ':zero': 0 },
          },
        },
      ],
    }));
  } catch (error) {
    if (isConditionalFailure(error)) {
      throw new ApiError(409, 'duplicate', 'That missing thing is already on the board.');
    }
    throw error;
  }
}

export function publishedRecord(input: Omit<ContributionRecord, 'pk' | 'sk' | 'gsi1pk' | 'gsi1sk' | 'gsi2pk' | 'gsi2sk' | 'reactionScore' | 'status' | 'reportCount'>): ContributionRecord {
  const reactionScore = input.reactions.same + input.reactions.oof + input.reactions.ha;
  return {
    ...input,
    ...contributionKey(input.id),
    gsi1pk: 'STATUS#published',
    gsi1sk: `${input.createdAt}#${input.id}`,
    gsi2pk: 'STATUS#published',
    gsi2sk: scoreKey(reactionScore, input.createdAt, input.id),
    reactionScore,
    status: 'published',
    reportCount: 0,
  };
}

export function isConditionalFailure(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const name = 'name' in error ? String(error.name) : '';
  return name === 'TransactionCanceledException' || name === 'ConditionalCheckFailedException';
}
