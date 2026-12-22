import { SESv2Client, SendEmailCommand } from '@aws-sdk/client-sesv2';
import type { Contribution } from '../../../shared/types';
import { log } from '../utils/log';

const ses = new SESv2Client({});

export function pinnedNoteEmail(note: Contribution): { subject: string; body: string } {
  const lines = [
    'Someone pinned a note on ohshitidonthavea.com.',
    '',
    `Oh shit, I don't have a ${note.phrase}`,
    `Name: ${note.authorName}`,
    `Pinned: ${note.createdAt}`,
    `Note id: ${note.id}`,
  ];
  if (note.story) {
    lines.splice(3, 0, `Context: ${note.story}`);
  }
  return {
    subject: `New note: ${note.phrase}`,
    body: lines.join('\n'),
  };
}

export async function notifyPinnedNote(note: Contribution): Promise<void> {
  const to = process.env.NOTE_NOTIFY_EMAIL?.trim();
  const from = process.env.NOTE_NOTIFY_FROM?.trim();
  if (!to || !from) return;

  const email = pinnedNoteEmail(note);
  try {
    await ses.send(new SendEmailCommand({
      FromEmailAddress: from,
      Destination: { ToAddresses: [to] },
      Content: {
        Simple: {
          Subject: { Data: email.subject, Charset: 'UTF-8' },
          Body: { Text: { Data: email.body, Charset: 'UTF-8' } },
        },
      },
    }));
  } catch (error) {
    log('error', 'note notify failed', {
      id: note.id,
      error: error instanceof Error ? error.message : String(error),
    });
  }
}
