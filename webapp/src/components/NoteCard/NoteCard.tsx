import type { Contribution, ReactionKind } from '@shared/types';

const LABELS: Record<ReactionKind, string> = { same: 'Same', oof: 'Oof', ha: 'Ha' };

function tilt(id: string): number {
  let hash = 0;
  for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) % 7;
  return hash - 3;
}

function when(iso: string): string {
  const delta = Date.now() - new Date(iso).getTime();
  const hours = Math.max(1, Math.round(delta / 3_600_000));
  if (hours < 24) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}

export function NoteCard({
  note,
  onReact,
  onReport,
}: {
  note: Contribution;
  onReact: (id: string, kind: ReactionKind) => void;
  onReport: (note: Contribution) => void;
}) {
  return (
    <article className={`note note-${note.id.length % 4}`} style={{ ['--tilt' as string]: `${tilt(note.id)}deg` }}>
      <span className="pin" aria-hidden="true" />
      <p className="note-kicker">Oh shit, I don&apos;t have a</p>
      <h2>{note.phrase}</h2>
      {note.story ? <p className="note-story">{note.story}</p> : null}
      <p className="note-meta">
        {note.authorName} · {when(note.createdAt)}
      </p>
      <div className="note-actions">
        {(Object.keys(LABELS) as ReactionKind[]).map((kind) => {
          const pressed = note.viewerReactions?.includes(kind) ?? false;
          return (
            <button
              key={kind}
              type="button"
              className={pressed ? 'chip pressed' : 'chip'}
              aria-pressed={pressed}
              onClick={() => onReact(note.id, kind)}
            >
              {LABELS[kind]} {note.reactions[kind]}
            </button>
          );
        })}
        <button type="button" className="text-button" onClick={() => onReport(note)}>
          Report
        </button>
      </div>
    </article>
  );
}
