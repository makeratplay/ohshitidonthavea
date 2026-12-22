import { GetCommand, PutCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import type { Statistics } from '../../../shared/types';
import { db, tableName } from './client';

export async function readStatistics(): Promise<Statistics> {
  const result = await db().send(new GetCommand({ TableName: tableName(), Key: { pk: 'STATS', sk: 'GLOBAL' } }));
  return {
    visitCount: Number(result.Item?.visitCount || 0),
    publishedCount: Number(result.Item?.publishedCount || 0),
  };
}

export async function recordVisit(fingerprint: string): Promise<{ statistics: Statistics; counted: boolean }> {
  const day = new Date().toISOString().slice(0, 10);
  try {
    await db().send(new PutCommand({
      TableName: tableName(),
      Item: { pk: `VISIT#${fingerprint}#${day}`, sk: 'DAY', ttl: Math.floor(Date.now() / 1000) + 60 * 60 * 48 },
      ConditionExpression: 'attribute_not_exists(pk)',
    }));
  } catch (error) {
    if (error && typeof error === 'object' && 'name' in error && error.name === 'ConditionalCheckFailedException') {
      return { statistics: await readStatistics(), counted: false };
    }
    throw error;
  }
  await db().send(new UpdateCommand({
    TableName: tableName(),
    Key: { pk: 'STATS', sk: 'GLOBAL' },
    UpdateExpression: 'ADD visitCount :one, publishedCount :zero',
    ExpressionAttributeValues: { ':one': 1, ':zero': 0 },
  }));
  return { statistics: await readStatistics(), counted: true };
}
