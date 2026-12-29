import { useCallback, useEffect, useRef, useState } from 'react';
import type { Contribution, ReactionKind } from '@shared/types';
import { BulletinBoard } from '../components/BulletinBoard/BulletinBoard';
import { ContributionNote, type PinFlightStart } from '../components/ContributionNote/ContributionNote';
import { DisclaimerNotice } from '../components/DisclaimerNotice/DisclaimerNotice';
import { HeaderSign } from '../components/HeaderSign/HeaderSign';
import { useBoard } from '../hooks/useBoard';
import { useStatistics } from '../hooks/useStatistics';
import { ApiRequestError, reactToContribution } from '../services/api';
import { apiMode } from '../services/config';

export function HomePage() {
  const board = useBoard('new');
  const { status: boardStatus, nextCursor, loadingMore, loadMore } = board;
  const stats = useStatistics();
  const [notice, setNotice] = useState('');
  const [composerOpen, setComposerOpen] = useState(false);
  const [highlightId, setHighlightId] = useState<string | null>(null);
  const [pendingFlight, setPendingFlight] = useState<(PinFlightStart & { noteId: string }) | null>(null);
  const flightActive = useRef(false);
  const pendingConfirm = useRef<{ tempId: string; note: Contribution; message: string } | null>(null);

  useEffect(() => {
    document.body.classList.add('board-page');
    return () => document.body.classList.remove('board-page');
  }, []);

  useEffect(() => {
    if (boardStatus !== 'ready' || !nextCursor || loadingMore) return;
    void loadMore();
  }, [boardStatus, nextCursor, loadingMore, loadMore]);

  useEffect(() => {
    if (!highlightId) return;
    const timer = window.setTimeout(() => setHighlightId(null), 2000);
    return () => window.clearTimeout(timer);
  }, [highlightId]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(''), 4000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  async function onReact(id: string, kind: ReactionKind) {
    if (id.startsWith('pending-')) return;
    setNotice('');
    try {
      board.replace(await reactToContribution(id, kind));
      stats.refresh();
    } catch (err) {
      setNotice(err instanceof ApiRequestError ? err.message : 'That reaction did not stick.');
    }
  }

  const closeComposer = useCallback(() => setComposerOpen(false), []);
  const openComposer = useCallback(() => setComposerOpen(true), []);
  const applyConfirm = useCallback(() => {
    const pending = pendingConfirm.current;
    if (!pending) return;
    pendingConfirm.current = null;
    board.replaceId(pending.tempId, pending.note);
    setHighlightId(pending.note.id);
    stats.refresh();
    setNotice(pending.message);
  }, [board, stats]);

  const finishFlight = useCallback(() => {
    flightActive.current = false;
    setPendingFlight(null);
    applyConfirm();
  }, [applyConfirm]);

  function onOptimistic(note: Contribution, flight?: PinFlightStart) {
    board.prepend(note);
    setHighlightId(note.id);
    flightActive.current = Boolean(flight);
    if (flight) setPendingFlight({ ...flight, noteId: note.id });
    window.setTimeout(() => document.getElementById(`note-${note.id}`)?.focus(), 50);
  }

  function onPinned(tempId: string, note: Contribution, message: string) {
    if (flightActive.current) {
      pendingConfirm.current = { tempId, note, message };
      return;
    }
    board.replaceId(tempId, note);
    setHighlightId(note.id);
    stats.refresh();
    setNotice(message);
  }

  function onFailed(tempId: string, message: string, reopen = true) {
    pendingConfirm.current = null;
    flightActive.current = false;
    board.remove(tempId);
    setHighlightId((current) => (current === tempId ? null : current));
    setPendingFlight(null);
    setNotice(message);
    if (reopen) setComposerOpen(true);
  }

  return (
    <div className={apiMode() === 'mock' ? 'home-shell has-sample-banner' : 'home-shell'}>
      {apiMode() === 'mock' ? <p className="banner">Sample notes for design review. Nothing here is saved to the live board.</p> : null}
      <div className="live-region" role="status" aria-live="polite">
        {notice ? <p className="pin-notice">{notice}</p> : null}
      </div>
      <BulletinBoard
        items={board.items}
        status={board.status}
        error={board.error}
        hasMore={Boolean(board.nextCursor)}
        loadingMore={board.loadingMore}
        highlightId={highlightId}
        composerOpen={composerOpen}
        pendingFlight={pendingFlight}
        hero={(
          <HeaderSign
            notes={board.items}
            publishedCount={stats.statistics?.publishedCount ?? (board.status === 'ready' ? board.items.length : null)}
            composerOpen={composerOpen}
            onPin={openComposer}
          />
        )}
        disclaimer={<DisclaimerNotice />}
        onRetry={() => void board.reload()}
        onLoadMore={() => void board.loadMore()}
        onReact={onReact}
        onFlightDone={finishFlight}
      />
      <ContributionNote
        open={composerOpen}
        onClose={closeComposer}
        onStart={() => setNotice('')}
        onOptimistic={onOptimistic}
        onPinned={onPinned}
        onFailed={onFailed}
        onPending={(message) => { setNotice(message); stats.refresh(); }}
      />
    </div>
  );
}
