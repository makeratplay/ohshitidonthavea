import { useMemo, useState } from 'react';
import type { BoardSort, Contribution, ReactionKind } from '@shared/types';
import { NoteCard } from '../NoteCard/NoteCard';

export function BulletinBoard({
  items,
  status,
  error,
  sort,
  onSort,
  onRetry,
  onReact,
  onReport,
}: {
  items: Contribution[];
  status: 'loading' | 'ready' | 'error';
  error: string;
  sort: BoardSort;
  onSort: (sort: BoardSort) => void;
  onRetry: () => void;
  onReact: (id: string, kind: ReactionKind) => void;
  onReport: (note: Contribution) => void;
}) {
  const [shuffled, setShuffled] = useState(false);
  const visible = useMemo(() => {
    if (!shuffled) return items;
    return [...items].sort((a, b) => a.id.localeCompare(b.id) * (a.phrase.length % 2 === 0 ? 1 : -1));
  }, [items, shuffled]);

  return (
    <section className="board-wrap" aria-labelledby="board-title">
      <div className="board-toolbar">
        <h2 id="board-title">The board</h2>
        <div className="sorts" role="tablist" aria-label="Sort notes">
          <button type="button" role="tab" aria-selected={sort === 'new' && !shuffled} onClick={() => { setShuffled(false); onSort('new'); }}>Latest</button>
          <button type="button" role="tab" aria-selected={sort === 'top' && !shuffled} onClick={() => { setShuffled(false); onSort('top'); }}>Loudest</button>
          <button type="button" role="tab" aria-selected={shuffled} onClick={() => setShuffled(true)}>Shuffle</button>
        </div>
      </div>
      <div className="board">
        {status === 'loading' ? <p className="board-status">Reading the notes…</p> : null}
        {status === 'error' ? (
          <div className="board-status">
            <p>{error}</p>
            <button type="button" className="button" onClick={onRetry}>Try the board again</button>
          </div>
        ) : null}
        {status === 'ready' && visible.length === 0 ? (
          <p className="board-status">The board is bare. Be the first to pin what you&apos;re missing.</p>
        ) : null}
        {status === 'ready' ? visible.map((note) => (
          <NoteCard key={note.id} note={note} onReact={onReact} onReport={onReport} />
        )) : null}
      </div>
    </section>
  );
}
