import type { ReactNode } from 'react';
import type { Contribution, ReactionKind } from '@shared/types';
import { NoteCard } from '../NoteCard/NoteCard';

export type BoardOrder = 'latest' | 'relatable' | 'shuffle';

export function BulletinBoard({
  items,
  status,
  error,
  order,
  publishedCount,
  visitNote,
  hasMore,
  loadingMore,
  highlightId,
  composer,
  onOrder,
  onRetry,
  onLoadMore,
  onReact,
}: {
  items: Contribution[];
  status: 'loading' | 'ready' | 'error';
  error: string;
  order: BoardOrder;
  publishedCount: number | null;
  visitNote: ReactNode;
  hasMore: boolean;
  loadingMore: boolean;
  highlightId: string | null;
  composer: ReactNode;
  onOrder: (order: BoardOrder) => void;
  onRetry: () => void;
  onLoadMore: () => void;
  onReact: (id: string, kind: ReactionKind) => void;
}) {
  return (
    <section className="board-wrap" aria-labelledby="board-title">
      <div className="board-toolbar">
        <div>
          <h2 id="board-title">The Wall of Missing Things</h2>
          <p className="note-count">
            {publishedCount === null ? 'Counting the notes…' : `${publishedCount.toLocaleString()} notes pinned`}
          </p>
          {visitNote}
        </div>
        <div className="sorts" role="tablist" aria-label="Sort notes">
          <button type="button" role="tab" aria-selected={order === 'latest'} onClick={() => onOrder('latest')}>Latest</button>
          <button type="button" role="tab" aria-selected={order === 'relatable'} onClick={() => onOrder('relatable')}>Most Relatable</button>
          <button type="button" role="tab" aria-selected={order === 'shuffle'} onClick={() => onOrder('shuffle')}>Shuffle</button>
        </div>
      </div>
      <div className="board">
        <div className="board-notes">
          {composer}
          {status === 'loading' ? (
            <>
              <p className="board-status">Reading the notes…</p>
              {Array.from({ length: 3 }, (_, index) => <div key={index} className="note skeleton" aria-hidden="true" />)}
            </>
          ) : null}
          {status === 'error' ? (
            <div className="board-status">
              <p>{error}</p>
              <button type="button" className="button" onClick={onRetry}>Try the board again</button>
            </div>
          ) : null}
          {status === 'ready' && items.length === 0 ? (
            <p className="board-status">The wall is bare. Your note can be the first one that isn&apos;t blank.</p>
          ) : null}
          {status === 'ready' ? items.map((note) => (
            <NoteCard
              key={note.id}
              note={note}
              highlighted={note.id === highlightId}
              onReact={onReact}
            />
          )) : null}
        </div>
        {status === 'ready' && hasMore ? (
          <div className="load-more">
            <button type="button" className="button" onClick={onLoadMore} disabled={loadingMore}>
              {loadingMore ? 'Finding more notes…' : 'Load More Notes'}
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
}
