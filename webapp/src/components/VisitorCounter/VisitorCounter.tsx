import type { Statistics } from '@shared/types';

export function VisitorCounter({ statistics, error }: { statistics: Statistics | null; error: boolean }) {
  if (error) return <p className="counter">Visitor count is resting.</p>;
  if (!statistics) return <p className="counter">Counting the people who stopped by…</p>;
  return (
    <p className="counter">
      <strong>{statistics.visitCount.toLocaleString()}</strong> visits
      <span aria-hidden="true"> · </span>
      <strong>{statistics.publishedCount.toLocaleString()}</strong> notes on the board
    </p>
  );
}
