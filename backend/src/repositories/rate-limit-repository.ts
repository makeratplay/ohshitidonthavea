import { UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { ApiError } from '../utils/errors';
import { db, tableName } from './client';

const LIMITS: Record<string, number> = {
  contribute: 5,
  react: 40,
  report: 8,
  visit: 30,
};

export async function enforceRateLimit(fingerprint: string, action: keyof typeof LIMITS): Promise<void> {
  const window = new Date().toISOString().slice(0, 13);
  const ttl = Math.floor(Date.now() / 1000) + 60 * 60 * 3;
  try {
    await db().send(new UpdateCommand({
      TableName: tableName(),
      Key: { pk: `RATE#${fingerprint}#${action}#${window}`, sk: 'COUNT' },
      UpdateExpression: 'ADD hits :one SET #ttl = :ttl',
      ConditionExpression: 'attribute_not_exists(hits) OR hits < :limit',
      ExpressionAttributeNames: { '#ttl': 'ttl' },
      ExpressionAttributeValues: { ':one': 1, ':limit': LIMITS[action], ':ttl': ttl },
    }));
  } catch (error) {
    if (error && typeof error === 'object' && 'name' in error && error.name === 'ConditionalCheckFailedException') {
      throw new ApiError(429, 'rate_limited', 'The board needs a minute. Try again later.');
    }
    throw error;
  }
}
