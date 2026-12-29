import { useState } from 'react';
import { MakerAtPlayLink } from '../MakerAtPlayLink/MakerAtPlayLink';
import { OriginStory } from '../OriginStory/OriginStory';

export function DisclaimerNotice() {
  const [open, setOpen] = useState(false);

  return (
    <aside className="disclaimer-notice" aria-labelledby="disclaimer-title">
      <h2 id="disclaimer-title">Wait. You actually read the disclaimer?</h2>
      <p>So did I. The domain wasn&apos;t registered, so I bought it.</p>
      <p>Welcome, fellow reader of unnecessarily small print.</p>
      <button type="button" className="text-button" onClick={() => setOpen(true)}>
        Why does this website exist?
      </button>
      <MakerAtPlayLink className="maker-logo-link" />
      {open ? <OriginStory onClose={() => setOpen(false)} /> : null}
    </aside>
  );
}
