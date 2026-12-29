import { useState } from 'react';
import type { Statistics } from '@shared/types';
import { MakerAtPlayLink } from '../MakerAtPlayLink/MakerAtPlayLink';
import { OriginStory } from '../OriginStory/OriginStory';
import { VisitorCounter } from '../VisitorCounter/VisitorCounter';

export function DisclaimerNotice({
  statistics,
  error,
}: {
  statistics: Statistics | null;
  error: boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <aside className="disclaimer-notice" aria-labelledby="disclaimer-title">
      <h2 id="disclaimer-title">Wait. You actually read the disclaimer?</h2>
      <p>So did I.</p>
      <p>I spotted this domain in a YouTube video disclaimer, discovered nobody owned it, and did what any reasonable person would do.</p>
      <p className="disclaimer-bought">I bought it.</p>
      <p>And now there&apos;s a website dedicated to all the things we don&apos;t have.</p>
      <button type="button" className="text-button" onClick={() => setOpen(true)}>
        The story behind this ridiculous website
      </button>
      <div className="disclaimer-brand">
        <MakerAtPlayLink />
        <p className="disclaimer-aside">Another completely unnecessary project.</p>
      </div>
      <VisitorCounter statistics={statistics} error={error} />
      {open ? <OriginStory onClose={() => setOpen(false)} /> : null}
    </aside>
  );
}
