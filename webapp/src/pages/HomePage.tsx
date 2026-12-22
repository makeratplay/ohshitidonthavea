import { useState } from 'react';
import type { BoardSort, Contribution, ReactionKind } from '@shared/types';
import { BulletinBoard } from '../components/BulletinBoard/BulletinBoard';
import { ContributionForm } from '../components/ContributionForm/ContributionForm';
import { Footer } from '../components/Footer/Footer';
import { Hero } from '../components/Hero/Hero';
import { OriginStory } from '../components/OriginStory/OriginStory';
import { ReportDialog } from '../components/ReportDialog/ReportDialog';
import { VisitorCounter } from '../components/VisitorCounter/VisitorCounter';
import { useBoard } from '../hooks/useBoard';
import { useStatistics } from '../hooks/useStatistics';
import { ApiRequestError, reactToContribution } from '../services/api';
import { apiMode } from '../services/config';

export function HomePage() {
  const [sort, setSort] = useState<BoardSort>('new');
  const board = useBoard(sort);
  const stats = useStatistics();
  const [reporting, setReporting] = useState<Contribution | null>(null);
  const [notice, setNotice] = useState('');

  async function onReact(id: string, kind: ReactionKind) {
    setNotice('');
    try {
      board.replace(await reactToContribution(id, kind));
      stats.refresh();
    } catch (err) {
      setNotice(err instanceof ApiRequestError ? err.message : 'That reaction did not stick.');
    }
  }

  return (
    <>
      <header className="topbar">
        <a className="wordmark" href="/">Maker at Play</a>
        <VisitorCounter statistics={stats.statistics} error={stats.error} />
      </header>
      {apiMode() === 'mock' ? <p className="banner">Sample notes for design review. Nothing here is saved to the live board.</p> : null}
      <main>
        <Hero />
        {notice ? <p className="form-error" role="status">{notice}</p> : null}
        <BulletinBoard
          items={board.items}
          status={board.status}
          error={board.error}
          sort={sort}
          onSort={(next) => { setNotice(''); setSort(next); }}
          onRetry={() => void board.reload()}
          onReact={onReact}
          onReport={setReporting}
        />
        <ContributionForm onStart={() => setNotice('')} onPinned={(note) => { board.prepend(note); stats.refresh(); }} />
        <OriginStory />
      </main>
      <Footer />
      {reporting ? <ReportDialog note={reporting} onClose={() => { setNotice(''); setReporting(null); }} /> : null}
    </>
  );
}
