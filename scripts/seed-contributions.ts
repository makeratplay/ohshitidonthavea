import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, GetCommand, TransactWriteCommand } from '@aws-sdk/lib-dynamodb';
import { fromIni } from '@aws-sdk/credential-providers';
import { SEED_NOTES } from '../shared/seed';
import { normalizePhrase } from '../shared/validation';
import './verify-aws-account';

const TABLE = 'ohshitidonthavea-board';

async function main() {
  const db = DynamoDBDocumentClient.from(new DynamoDBClient({
    region: process.env.EXPECTED_AWS_REGION || 'us-east-1',
    credentials: fromIni({ profile: 'makeratplay' }),
  }));
  let written = 0;
  for (const note of SEED_NOTES) {
    const existing = await db.send(new GetCommand({ TableName: TABLE, Key: { pk: `CONTRIB#${note.id}`, sk: 'META' } }));
    if (existing.Item) continue;
    const reactionScore = note.reactions.same + note.reactions.oof + note.reactions.ha;
    const normalizedPhrase = normalizePhrase(note.phrase);
    await db.send(new TransactWriteCommand({
      TransactItems: [
        {
          Put: {
            TableName: TABLE,
            Item: { pk: `DEDUPE#${normalizedPhrase}`, sk: 'PHRASE', contributionId: note.id },
            ConditionExpression: 'attribute_not_exists(pk)',
          },
        },
        {
          Put: {
            TableName: TABLE,
            Item: {
              pk: `CONTRIB#${note.id}`,
              sk: 'META',
              gsi1pk: 'STATUS#published',
              gsi1sk: `${note.createdAt}#${note.id}`,
              gsi2pk: 'STATUS#published',
              gsi2sk: `${String(reactionScore).padStart(8, '0')}#${note.createdAt}#${note.id}`,
              id: note.id,
              phrase: note.phrase,
              story: note.story,
              authorName: note.authorName,
              ...(note.location ? { location: note.location } : {}),
              createdAt: note.createdAt,
              reactions: note.reactions,
              reactionScore,
              status: 'published',
              normalizedPhrase,
              reportCount: 0,
            },
            ConditionExpression: 'attribute_not_exists(pk)',
          },
        },
      ],
    }));
    written += 1;
  }

  const stats = await db.send(new GetCommand({ TableName: TABLE, Key: { pk: 'STATS', sk: 'GLOBAL' } }));
  if (!stats.Item) {
    await db.send(new TransactWriteCommand({
      TransactItems: [{
        Put: {
          TableName: TABLE,
          Item: { pk: 'STATS', sk: 'GLOBAL', visitCount: 0, publishedCount: SEED_NOTES.length },
          ConditionExpression: 'attribute_not_exists(pk)',
        },
      }],
    }));
  }
  console.log(JSON.stringify({ seeded: written, table: TABLE }));
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
