import { useState } from 'react';
import type { Contribution, ReactionKind } from '@shared/types';
import { noteAppearance, relatableCount, viewerMarkedMeToo } from '../../lib/note-style';

export function NoteCard({
  note,
  highlighted,
  onReact,
  onDetailsToggle,
}: {
  note: Contribution;
  highlighted?: boolean;
  onReact: (id: string, kind: ReactionKind) => void;
  onDetailsToggle?: (open: boolean) => void;
}) {
  const look = noteAppearance(note.layoutId ?? note.id, note.paperStyle);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const count = relatableCount(note);
  const pressed = viewerMarkedMeToo(note);
  const when = new Date(note.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  const heartLabel = pressed
    ? (count > 0 ? `Remove heart, ${count}` : 'Remove heart')
    : (count > 0 ? `Heart, ${count}` : 'Heart');

  return (
    <article
      id={`note-${note.id}`}
      tabIndex={-1}
      className={[
        'note',
        `paper-${look.paper}`,
        `fastener-${look.fastener}`,
        look.stain ? 'has-stain' : '',
        look.tear ? 'has-tear' : '',
        look.curl ? 'has-curl' : '',
        highlighted ? 'just-pinned' : '',
      ].filter(Boolean).join(' ')}
      style={{ ['--tilt' as string]: `${look.tilt}deg` }}
    >
      {look.fastener.startsWith('pin-') ? <span className={`pin ${look.fastener}`} aria-hidden="true" /> : null}
      {look.fastener === 'tape' ? <span className="tape tape-top" aria-hidden="true" /> : null}
      {look.fastener === 'corners' ? (
        <>
          <span className="tape tape-left" aria-hidden="true" />
          <span className="tape tape-right" aria-hidden="true" />
        </>
      ) : null}
      {look.showPrefix ? <p className="note-kicker">Oh shit, I don&apos;t have a...</p> : null}
      <h3 className="note-phrase">{note.phrase}</h3>
      {note.story ? (
        <button
          type="button"
          className="text-button note-more"
          onClick={() => {
            const next = !detailsOpen;
            setDetailsOpen(next);
            onDetailsToggle?.(next);
          }}
        >
          {detailsOpen ? 'Hide the rest' : 'A little context'}
        </button>
      ) : null}
      {detailsOpen && note.story ? (
        <div className="note-details">
          <p>{note.story}</p>
        </div>
      ) : null}
      <p className="note-when">{when}</p>
      <p className="note-sign">— {note.authorName}</p>
      {note.location ? <p className="note-place">{note.location}</p> : null}
      <div className="note-actions">
        <button
          type="button"
          className={pressed ? 'heart-button pressed' : 'heart-button'}
          aria-pressed={pressed}
          aria-label={heartLabel}
          onClick={() => onReact(note.id, 'same')}
        >
          <svg className="heart-icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 20.4S3.6 15.2 2.1 10.7C1.1 7.7 2.6 4.8 5.6 4.2c1.8-.4 3.6.4 4.9 2 1.3-1.6 3.1-2.4 4.9-2 3 .6 4.5 3.5 3.5 6.5C20.4 15.2 12 20.4 12 20.4z" />
          </svg>
          {count > 0 ? <span className="heart-count">{count}</span> : null}
        </button>
      </div>
    </article>
  );
}
