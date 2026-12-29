import { useState } from 'react';
import { MakerAtPlayLink } from '../MakerAtPlayLink/MakerAtPlayLink';
import { OriginStory } from '../OriginStory/OriginStory';

export function DisclaimerNotice() {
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
      </div>
      {open ? <OriginStory onClose={() => setOpen(false)} /> : null}
    </aside>
  );
}
