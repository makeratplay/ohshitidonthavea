import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Contribution } from '@shared/types';

export function HeaderSign({
  notes,
  publishedCount,
  visitNote,
}: {
  notes: Contribution[];
  publishedCount: number | null;
  visitNote: ReactNode;
}) {
  const [index, setIndex] = useState(0);
  const picked = useRef(false);

  useEffect(() => {
    if (!picked.current && notes.length) {
      picked.current = true;
      setIndex(Math.floor(Math.random() * notes.length));
    }
    if (notes.length && index >= notes.length) setIndex(0);
  }, [notes, index]);

  const featured = notes[index];
  const phrase = featured?.phrase || '10mm socket';
  const author = featured?.authorName;

  return (
    <header className="shop-sign" aria-labelledby="site-title">
      <div className="caution-stripes" aria-hidden="true" />
      <div className="sign-plate">
        <span className="screw screw-tl" aria-hidden="true" />
        <span className="screw screw-tr" aria-hidden="true" />
        <span className="screw screw-bl" aria-hidden="true" />
        <span className="screw screw-br" aria-hidden="true" />
        <p className="sign-kicker" id="site-title">Oh shit, I don&apos;t have a...</p>
        <p className="sign-domain">.com</p>
        <p className="sign-phrase" key={phrase}>
          {phrase}
          {phrase.endsWith('.') || phrase.endsWith('!') || phrase.endsWith('?') ? '' : '.'}
        </p>
        {author ? <p className="sign-author">— {author}</p> : <p className="sign-author">Pin yours on the wall.</p>}
        <div className="sign-actions">
          <button
            type="button"
            className="sign-button"
            onClick={() => {
              if (!notes.length) return;
              setIndex((current) => (current + 1) % notes.length);
            }}
            disabled={!notes.length}
          >
            What else am I missing?
          </button>
        </div>
        <p className="sign-tagline">Every great project is missing something.</p>
        <div className="sign-stats">
          <p className="note-count">
            {publishedCount === null ? 'Counting the notes…' : `${publishedCount.toLocaleString()} notes pinned`}
          </p>
          {visitNote}
        </div>
      </div>
    </header>
  );
}
