import { SESv2Client, SendEmailCommand } from '@aws-sdk/client-sesv2';
import type { Contribution } from '../../../shared/types';
import { fingerprintSalt } from '../utils/fingerprint';
import { removalPageUrl, removalToken } from '../utils/removal-token';
import { log } from '../utils/log';

const ses = new SESv2Client({});

export function pinnedNoteEmail(note: Contribution, removeUrl?: string, discoveredVia?: string): { subject: string; text: string; html: string } {
  const lines = [
    'Someone pinned a note on ohshitidonthavea.com.',
    '',
    `Oh shit, I don't have a ${note.phrase}`,
  ];
  if (note.story) lines.push(`Context: ${note.story}`);
  lines.push(`Name: ${note.authorName}`);
  if (note.location) lines.push(`Location: ${note.location}`);
  if (discoveredVia) lines.push(`Found the site via: ${discoveredVia}`);
  lines.push(`Pinned: ${note.createdAt}`, `Note id: ${note.id}`);
  if (removeUrl) {
    lines.push('', 'Remove this note:', removeUrl);
  }

  const htmlParts = [
    '<p>Someone pinned a note on ohshitidonthavea.com.</p>',
    `<p>Oh shit, I don't have a ${escapeHtml(note.phrase)}</p>`,
    `<p>Name: ${escapeHtml(note.authorName)}</p>`,
  ];
  if (note.location) htmlParts.push(`<p>Location: ${escapeHtml(note.location)}</p>`);
  if (note.story) htmlParts.push(`<p>Context: ${escapeHtml(note.story)}</p>`);
  if (discoveredVia) htmlParts.push(`<p>Found the site via: ${escapeHtml(discoveredVia)}</p>`);
  htmlParts.push(`<p>Pinned: ${escapeHtml(note.createdAt)}</p>`);
  if (removeUrl) {
    htmlParts.push(`<p><a href="${escapeHtml(removeUrl)}">Open the page to remove this note</a></p>`);
  }

  return {
    subject: `New note: ${note.phrase}`,
    text: lines.join('\n'),
    html: htmlParts.join(''),
  };
}

export async function notifyPinnedNote(note: Contribution, discoveredVia?: string): Promise<void> {
  const to = process.env.NOTE_NOTIFY_EMAIL?.trim();
  const from = process.env.NOTE_NOTIFY_FROM?.trim();
  if (!to || !from) return;

  let removeUrl: string | undefined;
  try {
    const salt = await fingerprintSalt();
    removeUrl = removalPageUrl(note.id, removalToken(note.id, salt));
  } catch (error) {
    log('error', 'note removal link failed', {
      id: note.id,
      error: error instanceof Error ? error.message : String(error),
    });
  }

  const email = pinnedNoteEmail(note, removeUrl, discoveredVia);
  try {
    await ses.send(new SendEmailCommand({
      FromEmailAddress: from,
      Destination: { ToAddresses: [to] },
      Content: {
        Simple: {
          Subject: { Data: email.subject, Charset: 'UTF-8' },
          Body: {
            Text: { Data: email.text, Charset: 'UTF-8' },
            Html: { Data: email.html, Charset: 'UTF-8' },
          },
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

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
