import { GetCommand, TransactWriteCommand } from '@aws-sdk/lib-dynamodb';
import type { ReactionKind } from '../../../shared/types';
import { ApiError } from '../utils/errors';
import { db, tableName } from './client';
import { contributionKey, scoreKey, type ContributionRecord } from '../models/records';
import { getContribution, isConditionalFailure } from './contribution-repository';

export async function viewerReactions(contributionId: string, fingerprint: string, kinds: ReactionKind[]): Promise<ReactionKind[]> {
  const found: ReactionKind[] = [];
  for (const kind of kinds) {
    const result = await db().send(new GetCommand({
      TableName: tableName(),
      Key: { pk: `CONTRIB#${contributionId}`, sk: `REACT#${fingerprint}#${kind}` },
    }));
    if (result.Item) found.push(kind);
  }
  return found;
}

export async function hasReaction(id: string, kind: ReactionKind, fingerprint: string): Promise<boolean> {
  const result = await db().send(new GetCommand({
    TableName: tableName(),
    Key: { pk: `CONTRIB#${id}`, sk: `REACT#${fingerprint}#${kind}` },
  }));
  return Boolean(result.Item);
}

export async function addReaction(id: string, kind: ReactionKind, fingerprint: string): Promise<ContributionRecord> {
  const current = await getContribution(id);
  if (!current || current.status !== 'published') throw new ApiError(404, 'not_found', 'That note is not on the board.');
  const nextScore = current.reactionScore + 1;
  try {
    await db().send(new TransactWriteCommand({
      TransactItems: [
        {
          Put: {
            TableName: tableName(),
            Item: { pk: `CONTRIB#${id}`, sk: `REACT#${fingerprint}#${kind}`, kind, createdAt: new Date().toISOString() },
            ConditionExpression: 'attribute_not_exists(pk)',
          },
        },
        {
          Update: {
            TableName: tableName(),
            Key: contributionKey(id),
            UpdateExpression: 'SET reactions.#kind = reactions.#kind + :one, reactionScore = :score, gsi2sk = :gsi2sk',
            ConditionExpression: '#status = :published',
            ExpressionAttributeNames: { '#kind': kind, '#status': 'status' },
            ExpressionAttributeValues: {
              ':one': 1,
              ':score': nextScore,
              ':gsi2sk': scoreKey(nextScore, current.createdAt, id),
              ':published': 'published',
            },
          },
        },
      ],
    }));
  } catch (error) {
    if (isConditionalFailure(error)) throw new ApiError(409, 'duplicate_reaction', 'You already left that reaction.');
    throw error;
  }
  const updated = await getContribution(id);
  if (!updated) throw new ApiError(404, 'not_found', 'That note is not on the board.');
  return updated;
}

export async function removeReaction(id: string, kind: ReactionKind, fingerprint: string): Promise<ContributionRecord> {
  const current = await getContribution(id);
  if (!current || current.status !== 'published') throw new ApiError(404, 'not_found', 'That note is not on the board.');
  const nextScore = Math.max(0, current.reactionScore - 1);
  try {
    await db().send(new TransactWriteCommand({
      TransactItems: [
        {
          Delete: {
            TableName: tableName(),
            Key: { pk: `CONTRIB#${id}`, sk: `REACT#${fingerprint}#${kind}` },
            ConditionExpression: 'attribute_exists(pk)',
          },
        },
        {
          Update: {
            TableName: tableName(),
            Key: contributionKey(id),
            UpdateExpression: 'SET reactions.#kind = reactions.#kind - :one, reactionScore = :score, gsi2sk = :gsi2sk',
            ConditionExpression: '#status = :published AND reactions.#kind >= :one',
            ExpressionAttributeNames: { '#kind': kind, '#status': 'status' },
            ExpressionAttributeValues: {
              ':one': 1,
              ':score': nextScore,
              ':gsi2sk': scoreKey(nextScore, current.createdAt, id),
              ':published': 'published',
            },
          },
        },
      ],
    }));
  } catch (error) {
    if (isConditionalFailure(error)) throw new ApiError(409, 'missing_reaction', 'That reaction is not on this note.');
    throw error;
  }
  const updated = await getContribution(id);
  if (!updated) throw new ApiError(404, 'not_found', 'That note is not on the board.');
  return updated;
}
