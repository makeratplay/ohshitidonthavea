import { useEffect, useState } from 'react';
import type { Contribution, ReactionKind } from '@shared/types';
import { BulletinBoard } from '../components/BulletinBoard/BulletinBoard';
import { ContributionNote } from '../components/ContributionNote/ContributionNote';
import { DisclaimerNotice } from '../components/DisclaimerNotice/DisclaimerNotice';
import { Footer } from '../components/Footer/Footer';
import { HeaderSign } from '../components/HeaderSign/HeaderSign';
import { VisitorCounter } from '../components/VisitorCounter/VisitorCounter';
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
    const timer = window.setTimeout(() => setHighlightId(null), 2400);
    return () => window.clearTimeout(timer);
  }, [highlightId]);

  async function onReact(id: string, kind: ReactionKind) {
    setNotice('');
    try {
      board.replace(await reactToContribution(id, kind));
      stats.refresh();
    } catch (err) {
      setNotice(err instanceof ApiRequestError ? err.message : 'That reaction did not stick.');
    }
  }

  function onPinned(note: Contribution, message: string) {
    stats.refresh();
    board.prepend(note);
    setHighlightId(note.id);
    setNotice(message);
    window.setTimeout(() => document.getElementById(`note-${note.id}`)?.focus(), 50);
  }

  function openComposer() {
    setComposerOpen(true);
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
        hero={(
          <HeaderSign
            notes={board.items}
            publishedCount={stats.statistics?.publishedCount ?? (board.status === 'ready' ? board.items.length : null)}
            visitNote={<VisitorCounter statistics={stats.statistics} error={stats.error} />}
          />
        )}
        disclaimer={<DisclaimerNotice />}
        footer={<Footer />}
        composer={(
          <ContributionNote
            open={composerOpen}
            onOpen={openComposer}
            onClose={() => setComposerOpen(false)}
            onStart={() => setNotice('')}
            onPinned={onPinned}
            onPending={(message) => { setNotice(message); stats.refresh(); }}
          />
        )}
        onAddNote={openComposer}
        onRetry={() => void board.reload()}
        onLoadMore={() => void board.loadMore()}
        onReact={onReact}
      />
    </div>
  );
}
