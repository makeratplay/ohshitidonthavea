import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Contribution, ReactionKind } from '@shared/types';
import { useBoardViewport } from '../../hooks/useBoardViewport';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import {
  DISCLAIMER_SIZE,
  LOAD_MORE_SIZE,
  NOTE_SIZE,
  STATUS_SIZE,
  itemMap,
  layoutBoard,
} from '../../lib/board-layout';
import { noteAppearance } from '../../lib/note-style';
import { NoteCard } from '../NoteCard/NoteCard';
import { NotePinningTransition, type PinFlight } from '../NotePinningTransition/NotePinningTransition';
import type { PinFlightStart } from '../ContributionNote/ContributionNote';

export function BulletinBoard({
  items,
  status,
  error,
  hasMore,
  loadingMore,
  highlightId,
  composerOpen,
  pendingFlight,
  disclaimer,
  hero,
  onRetry,
  onLoadMore,
  onReact,
  onFlightDone,
}: {
  items: Contribution[];
  status: 'loading' | 'ready' | 'error';
  error: string;
  hasMore: boolean;
  loadingMore: boolean;
  highlightId: string | null;
  composerOpen: boolean;
  pendingFlight: (PinFlightStart & { noteId: string }) | null;
  disclaimer: ReactNode;
  hero: ReactNode;
  onRetry: () => void;
  onLoadMore: () => void;
  onReact: (id: string, kind: ReactionKind) => void;
  onFlightDone: () => void;
}) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const [flight, setFlight] = useState<PinFlight | null>(null);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());
  const [frontOrder, setFrontOrder] = useState<string[]>([]);
  const bringToFront = useCallback((id: string) => {
    setFrontOrder((current) => {
      if (current[current.length - 1] === id) return current;
      return [...current.filter((item) => item !== id), id];
    });
  }, []);
  const layout = useMemo(() => {
    const boardItems = [
      { id: 'disclaimer', ...DISCLAIMER_SIZE },
    ];
    if (status === 'loading') {
      boardItems.push(
        { id: 'status', ...STATUS_SIZE },
        { id: 'skeleton-1', ...NOTE_SIZE },
        { id: 'skeleton-2', ...NOTE_SIZE },
        { id: 'skeleton-3', ...NOTE_SIZE },
      );
    } else if (status === 'error' || (status === 'ready' && items.length === 0)) {
      boardItems.push({ id: 'status', ...STATUS_SIZE });
    } else {
      boardItems.push(...items.map((note) => ({ id: note.layoutId ?? note.id, ...NOTE_SIZE })));
      if (hasMore) boardItems.push({ id: 'load-more', ...LOAD_MORE_SIZE });
    }
    return layoutBoard(boardItems);
  }, [hasMore, items, status]);
  const placed = useMemo(() => itemMap(layout), [layout]);
  const viewport = useBoardViewport({
    viewportRef,
    boardWidth: layout.width,
    boardHeight: layout.height,
    heroCenterX: layout.hero.x + layout.hero.width / 2,
    heroCenterY: layout.hero.y + layout.hero.height / 2,
    heroWidth: layout.hero.width,
    heroHeight: layout.hero.height,
    belowHeroHeight: DISCLAIMER_SIZE.height + 22,
    locked: composerOpen,
  });

  useEffect(() => {
    if (!highlightId) return;
    const match = items.find((item) => item.id === highlightId || item.layoutId === highlightId);
    const note = match ? placed.get(match.layoutId ?? match.id) : placed.get(highlightId);
    if (!note) return;
    viewport.revealNote(note.x + note.width / 2, note.y + note.height / 2, note.width, note.height);
    bringToFront(match?.layoutId ?? match?.id ?? highlightId);
    // Pan only when a newly pinned note should come into view.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [highlightId, items, placed]);

  useEffect(() => {
    if (!pendingFlight) {
      setFlight(null);
      return;
    }
    if (reducedMotion) {
      onFlightDone();
      return;
    }
    const match = items.find((item) => item.id === pendingFlight.noteId || item.layoutId === pendingFlight.noteId);
    const slot = match ? placed.get(match.layoutId ?? match.id) : placed.get(pendingFlight.noteId);
    if (!slot) return;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      const target = document.getElementById(`note-${pendingFlight.noteId}`);
      if (!target || cancelled) {
        onFlightDone();
        return;
      }
      const to = target.getBoundingClientRect();
      const look = noteAppearance(match?.layoutId ?? pendingFlight.noteId, pendingFlight.paperStyle);
      setFlight({
        noteId: pendingFlight.noteId,
        from: pendingFlight.from,
        to,
        paperStyle: pendingFlight.paperStyle,
        phrase: pendingFlight.phrase,
        authorName: pendingFlight.authorName,
        location: pendingFlight.location,
        story: pendingFlight.story,
        tilt: look.tilt,
      });
    }, 40);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [items, onFlightDone, pendingFlight, placed, reducedMotion]);

  const disclaimerPlace = placed.get('disclaimer');
  const statusPlace = placed.get('status');
  const loadMorePlace = placed.get('load-more');
  const hidingId = flight?.noteId ?? null;

  return (
    <section className="board-stage" aria-labelledby="board-title" {...(composerOpen ? { inert: '' } : {})}>
      <h2 id="board-title" className="sr-only">The Wall of Missing Things</h2>
      <div
        ref={viewportRef}
        className={viewport.dragging ? 'board-viewport is-dragging' : 'board-viewport'}
        onPointerDown={viewport.onPointerDown}
        onPointerMove={viewport.onPointerMove}
        onPointerUp={viewport.onPointerUp}
        onPointerCancel={viewport.onPointerCancel}
      >
        <div
          className="board-canvas"
          style={{
            width: layout.width,
            height: layout.height,
            transform: `translate(${viewport.view.x}px, ${viewport.view.y}px) scale(${viewport.view.scale})`,
          }}
        >
          <div
            className="board-hero"
            style={{
              left: layout.hero.x,
              top: layout.hero.y,
              width: layout.hero.width,
              height: layout.hero.height,
            }}
          >
            {hero}
          </div>
          {disclaimerPlace ? (
            <div
              className="board-slot"
              style={{ left: disclaimerPlace.x, top: disclaimerPlace.y, width: disclaimerPlace.width, height: disclaimerPlace.height }}
            >
              {disclaimer}
            </div>
          ) : null}
          {status === 'loading' && statusPlace ? (
            <p
              className="board-status board-slot"
              style={{ left: statusPlace.x, top: statusPlace.y, width: statusPlace.width }}
            >
              Reading the notes…
            </p>
          ) : null}
          {status === 'loading' ? ['skeleton-1', 'skeleton-2', 'skeleton-3'].map((id) => {
            const slot = placed.get(id);
            if (!slot) return null;
            return (
              <div
                key={id}
                className="note skeleton board-slot"
                aria-hidden="true"
                style={{ left: slot.x, top: slot.y, width: slot.width, height: slot.height }}
              />
            );
          }) : null}
          {status === 'error' && statusPlace ? (
            <div
              className="board-status board-slot"
              style={{ left: statusPlace.x, top: statusPlace.y, width: statusPlace.width }}
            >
              <p>{error}</p>
              <button type="button" className="button" onClick={onRetry}>Try the board again</button>
            </div>
          ) : null}
          {status === 'ready' && items.length === 0 && statusPlace ? (
            <p
              className="board-status board-slot"
              style={{ left: statusPlace.x, top: statusPlace.y, width: statusPlace.width }}
            >
              The wall is bare. Your note can be the first one that isn&apos;t blank.
            </p>
          ) : null}
          {status === 'ready' ? items.map((note) => {
            const key = note.layoutId ?? note.id;
            const slot = placed.get(key);
            if (!slot) return null;
            const stackIndex = frontOrder.indexOf(key);
            return (
              <div
                key={key}
                className={[
                  'board-slot',
                  note.id === hidingId ? 'is-pinning' : '',
                  expandedIds.has(key) ? 'is-expanded' : '',
                  stackIndex >= 0 ? 'is-front' : '',
                ].filter(Boolean).join(' ')}
                style={{
                  left: slot.x,
                  top: slot.y,
                  width: slot.width,
                  ...(stackIndex >= 0 ? { zIndex: 10 + stackIndex } : {}),
                }}
                onPointerDown={() => bringToFront(key)}
                onFocusCapture={() => bringToFront(key)}
              >
                <NoteCard
                  note={note}
                  highlighted={(note.id === highlightId || note.layoutId === highlightId) && note.id !== hidingId}
                  onReact={onReact}
                  onDetailsToggle={(open) => {
                    setExpandedIds((current) => {
                      const next = new Set(current);
                      if (open) next.add(key);
                      else next.delete(key);
                      return next;
                    });
                    if (open) bringToFront(key);
                  }}
                />
              </div>
            );
          }) : null}
          {status === 'ready' && hasMore && loadMorePlace ? (
            <div
              className="load-more board-slot"
              style={{ left: loadMorePlace.x, top: loadMorePlace.y, width: loadMorePlace.width }}
            >
              <button type="button" className="button" onClick={onLoadMore} disabled={loadingMore}>
                {loadingMore ? 'Finding more notes…' : 'Load More Notes'}
              </button>
            </div>
          ) : null}
        </div>
      </div>

      {composerOpen ? null : (
        <div className="board-dock" role="toolbar" aria-label="Board controls">
          <div className="board-dock-zoom" role="group" aria-label="Board zoom">
            <button type="button" className="dock-button" onClick={viewport.zoomOut} aria-label="Zoom out">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14" /></svg>
            </button>
            <button type="button" className="dock-button" onClick={viewport.zoomIn} aria-label="Zoom in">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
            </button>
            <button type="button" className="dock-button dock-label" onClick={viewport.centerHero}>
              Reset
            </button>
          </div>
        </div>
      )}
      {flight ? <NotePinningTransition flight={flight} onDone={onFlightDone} /> : null}
    </section>
  );
}
