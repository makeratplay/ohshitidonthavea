import type { Statistics } from '@shared/types';

export function VisitorCounter({ statistics, error }: { statistics: Statistics | null; error: boolean }) {
  if (error) return <p className="visit-note">The fine-print counter is resting.</p>;
  if (!statistics) return <p className="visit-note">Counting the people who actually read the fine print…</p>;
  return (
    <p className="visit-note">
      People who actually read the fine print: <strong>{statistics.visitCount.toLocaleString()}</strong>
      <span className="visit-clarify"> Approximate website visits.</span>
    </p>
  );
}
