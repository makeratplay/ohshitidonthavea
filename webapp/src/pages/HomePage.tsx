import { useEffect, useMemo, useRef, useState } from 'react';
import type { BoardSort, Contribution, ReactionKind } from '@shared/types';
import { BulletinBoard, type BoardOrder } from '../components/BulletinBoard/BulletinBoard';
import { ContributionNote } from '../components/ContributionNote/ContributionNote';
import { DisclaimerNotice } from '../components/DisclaimerNotice/DisclaimerNotice';
import { Footer } from '../components/Footer/Footer';
import { HeaderSign } from '../components/HeaderSign/HeaderSign';
import { VisitorCounter } from '../components/VisitorCounter/VisitorCounter';
import { useBoard } from '../hooks/useBoard';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { useStatistics } from '../hooks/useStatistics';
import { ApiRequestError, reactToContribution } from '../services/api';
import { apiMode } from '../services/config';

function shuffleItems(items: Contribution[], seed: number): Contribution[] {
  const copy = [...items];
  let state = seed || 1;
  for (let index = copy.length - 1; index > 0; index -= 1) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const swap = state % (index + 1);
    [copy[index], copy[swap]] = [copy[swap], copy[index]];
  }
  return copy;
}

export function HomePage() {
  const [order, setOrder] = useState<BoardOrder>('latest');
  const [shuffleSeed, setShuffleSeed] = useState(1);
  const [shuffledIds, setShuffledIds] = useState<string[]>([]);
  const sort: BoardSort = order === 'relatable' ? 'top' : 'new';
  const board = useBoard(sort);
  const stats = useStatistics();
  const mobile = useMediaQuery('(max-width: 700px)');
  const itemIds = board.items.map((item) => item.id).join('|');
  const [notice, setNotice] = useState('');
  const [noticeAction, setNoticeAction] = useState(false);
  const [composerOpen, setComposerOpen] = useState(false);
  const [highlightId, setHighlightId] = useState<string | null>(null);
  const [showSticky, setShowSticky] = useState(false);
  const seenPin = useRef(false);

  useEffect(() => {
    if (order !== 'shuffle') return;
    setShuffledIds(shuffleItems(board.items, shuffleSeed).map((item) => item.id));
    // Reshuffle when the set of notes changes, not when a reaction updates a card.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [order, shuffleSeed, itemIds]);

  useEffect(() => {
    if (!mobile) {
      setShowSticky(false);
      return;
    }
    const target = document.getElementById('pin');
    if (!target) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) seenPin.current = true;
      setShowSticky(seenPin.current && !entry.isIntersecting);
    }, { threshold: 0.2 });
    observer.observe(target);
    return () => observer.disconnect();
  }, [mobile, board.status]);

  useEffect(() => {
    if (!highlightId) return;
    const timer = window.setTimeout(() => setHighlightId(null), 2400);
    return () => window.clearTimeout(timer);
  }, [highlightId]);

  const visible = useMemo(() => {
    if (order !== 'shuffle') return board.items;
    const byId = new Map(board.items.map((item) => [item.id, item]));
    const ids = shuffledIds.length ? shuffledIds : shuffleItems(board.items, shuffleSeed).map((item) => item.id);
    return ids.map((id) => byId.get(id)).filter((item): item is Contribution => Boolean(item));
  }, [board.items, order, shuffledIds, shuffleSeed]);

  async function onReact(id: string, kind: ReactionKind) {
    setNotice('');
    setNoticeAction(false);
    try {
      board.replace(await reactToContribution(id, kind));
      stats.refresh();
    } catch (err) {
      setNotice(err instanceof ApiRequestError ? err.message : 'That reaction did not stick.');
    }
  }

  function onPinned(note: Contribution, message: string) {
    stats.refresh();
    if (order === 'latest') {
      board.prepend(note);
      setHighlightId(note.id);
      setNotice(message);
      setNoticeAction(false);
      window.setTimeout(() => document.getElementById(`note-${note.id}`)?.focus(), 50);
      return;
    }
    setNotice(`${message} It is on the wall under Latest.`);
    setNoticeAction(true);
  }

  return (
    <>
      {apiMode() === 'mock' ? <p className="banner">Sample notes for design review. Nothing here is saved to the live board.</p> : null}
      <HeaderSign notes={board.items} />
      <DisclaimerNotice />
      <main>
        <div className="live-region" role="status" aria-live="polite">
          {notice ? (
            <p className="pin-notice">
              {notice}
              {noticeAction ? (
                <button
                  type="button"
                  className="text-button"
                  onClick={() => {
                    setOrder('latest');
                    setNoticeAction(false);
                    setNotice('Showing the latest notes.');
                  }}
                >
                  View Latest
                </button>
              ) : null}
            </p>
          ) : null}
        </div>
        <BulletinBoard
          items={visible}
          status={board.status}
          error={board.error}
          order={order}
          publishedCount={stats.statistics?.publishedCount ?? (board.status === 'ready' ? board.items.length : null)}
          visitNote={<VisitorCounter statistics={stats.statistics} error={stats.error} />}
          hasMore={Boolean(board.nextCursor)}
          loadingMore={board.loadingMore}
          highlightId={highlightId}
          composer={(
            <ContributionNote
              open={composerOpen}
              onOpen={() => setComposerOpen(true)}
              onClose={() => setComposerOpen(false)}
              onStart={() => { setNotice(''); setNoticeAction(false); }}
              onPinned={onPinned}
              onPending={(message) => { setNotice(message); stats.refresh(); }}
            />
          )}
          onOrder={(next) => {
            setNotice('');
            setNoticeAction(false);
            if (next === 'shuffle') setShuffleSeed(Date.now());
            setOrder(next);
          }}
          onRetry={() => void board.reload()}
          onLoadMore={() => void board.loadMore()}
          onReact={onReact}
        />
      </main>
      <Footer />
      {showSticky ? (
        <button type="button" className="sticky-add" onClick={() => { setComposerOpen(true); document.getElementById('pin')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }}>
          Add a Note
        </button>
      ) : null}
    </>
  );
}
