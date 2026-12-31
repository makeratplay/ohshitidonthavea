import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import type { PaperStyle } from '@shared/paper';
import { noteAppearance } from '../../lib/note-style';

export interface PinFlight {
  noteId: string;
  from: DOMRect;
  to: DOMRect;
  paperStyle: PaperStyle;
  phrase: string;
  authorName: string;
  location?: string;
  story?: string;
  tilt: number;
}

export function NotePinningTransition({
  flight,
  onDone,
}: {
  flight: PinFlight;
  onDone: () => void;
}) {
  const node = useRef<HTMLDivElement>(null);
  const look = noteAppearance(flight.noteId, flight.paperStyle);

  useEffect(() => {
    const element = node.current;
    if (!element) {
      onDone();
      return;
    }
    const dx = flight.to.left - flight.from.left;
    const dy = flight.to.top - flight.from.top;
    const scaleX = flight.to.width / Math.max(flight.from.width, 1);
    const scaleY = flight.to.height / Math.max(flight.from.height, 1);
    const animation = element.animate(
      [
        {
          transform: 'translate(0, 0) scale(1) rotate(0deg)',
          boxShadow: '0 16px 28px rgba(10, 18, 24, 0.38)',
          offset: 0,
        },
        {
          transform: 'translate(0, -8px) scale(1.03) rotate(-1.5deg)',
          boxShadow: '0 22px 34px rgba(10, 18, 24, 0.42)',
          offset: 0.18,
        },
        {
          transform: `translate(${dx}px, ${dy}px) scale(${scaleX}, ${scaleY}) rotate(${flight.tilt}deg)`,
          boxShadow: '0 10px 16px rgba(10, 18, 24, 0.3)',
          offset: 0.82,
        },
        {
          transform: `translate(${dx}px, ${dy}px) scale(${scaleX}, ${scaleY}) rotate(${flight.tilt}deg)`,
          boxShadow: '0 8px 14px rgba(10, 18, 24, 0.28)',
          offset: 1,
        },
      ],
      { duration: 780, easing: 'cubic-bezier(0.22, 0.8, 0.28, 1)', fill: 'forwards' },
    );
    const finish = () => onDone();
    animation.addEventListener('finish', finish);
    animation.addEventListener('cancel', finish);
    return () => {
      animation.removeEventListener('finish', finish);
      animation.removeEventListener('cancel', finish);
      animation.cancel();
    };
  }, [flight, onDone]);

  return createPortal(
    <div
      ref={node}
      className="pin-flight"
      aria-hidden="true"
      style={{
        left: flight.from.left,
        top: flight.from.top,
        width: flight.from.width,
        height: flight.from.height,
      }}
    >
      <article
        className={[
          'note',
          `paper-${look.paper}`,
          `fastener-${look.fastener}`,
          look.stain ? 'has-stain' : '',
          look.tear ? 'has-tear' : '',
          look.curl ? 'has-curl' : '',
        ].filter(Boolean).join(' ')}
        style={{ ['--tilt' as string]: '0deg' }}
      >
        {look.fastener.startsWith('pin-') ? <span className={`pin ${look.fastener}`} aria-hidden="true" /> : null}
        {look.fastener === 'tape' ? <span className="tape tape-top" aria-hidden="true" /> : null}
        {look.fastener === 'corners' ? (
          <>
            <span className="tape tape-left" aria-hidden="true" />
            <span className="tape tape-right" aria-hidden="true" />
          </>
        ) : null}
        {look.showPrefix ? <p className="note-kicker">Oh shit, I don&apos;t have a...</p> : null}
        <h3 className="note-phrase">{flight.phrase}</h3>
        <p className="note-sign">— {flight.authorName}</p>
        {flight.location ? <p className="note-place">{flight.location}</p> : null}
      </article>
    </div>,
    document.body,
  );
}
