import { useEffect, useMemo, useRef, useState } from 'react';
import type { Contribution } from '@shared/types';
import {
  FEATURED_FADE_MS,
  FEATURED_FALLBACK_PHRASE,
  FEATURED_ROTATE_MS,
  eligibleFeaturedNotes,
  noteCountLabel,
  pickFeaturedNote,
} from '../../lib/featured-notes';
import { useMediaQuery } from '../../hooks/useMediaQuery';

function PinIcon() {
  return (
    <svg className="pin-icon" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="8" r="4.2" />
      <path d="M12 12.2v8.2" />
    </svg>
  );
}

function ShuffleIcon() {
  return (
    <svg className="shuffle-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 7h4l8 10h4" />
      <path d="M16 7h4v4" />
      <path d="M4 17h4l2.2-2.8" />
      <path d="M16 17h4v-4" />
    </svg>
  );
}

export function HeaderSign({
  notes,
  publishedCount,
  composerOpen,
  onPin,
}: {
  notes: Contribution[];
  publishedCount: number | null;
  composerOpen: boolean;
  onPin: () => void;
}) {
  const eligible = useMemo(() => eligibleFeaturedNotes(notes), [notes]);
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [featuredId, setFeaturedId] = useState<string | null>(null);
  const [visible, setVisible] = useState(true);
  const [paused, setPaused] = useState(false);
  const seen = useRef(new Set<string>());
  const featuredIdRef = useRef<string | null>(null);
  const fadeTimer = useRef<number | null>(null);
  const rotateTimer = useRef<number | null>(null);
  featuredIdRef.current = featuredId;

  const featured = eligible.find((note) => note.id === featuredId) ?? null;
  const phrase = featured?.phrase || FEATURED_FALLBACK_PHRASE;
  const author = featured ? featured.authorName : null;

  function clearTimers() {
    if (fadeTimer.current) window.clearTimeout(fadeTimer.current);
    if (rotateTimer.current) window.clearTimeout(rotateTimer.current);
    fadeTimer.current = null;
    rotateTimer.current = null;
  }

  function showNote(next: Contribution | null, animate: boolean) {
    if (fadeTimer.current) window.clearTimeout(fadeTimer.current);
    const apply = () => {
      if (next) {
        seen.current.add(next.id);
        if (seen.current.size >= eligible.length) {
          seen.current = new Set(next.id ? [next.id] : []);
        }
        setFeaturedId(next.id);
      } else {
        setFeaturedId(null);
      }
      setVisible(true);
    };
    if (!animate || reducedMotion) {
      apply();
      return;
    }
    setVisible(false);
    fadeTimer.current = window.setTimeout(apply, FEATURED_FADE_MS);
  }

  function advance(animate: boolean) {
    const next = pickFeaturedNote(eligible, featuredIdRef.current, seen.current);
    showNote(next, animate);
  }

  useEffect(() => {
    if (!eligible.length) {
      setFeaturedId(null);
      return;
    }
    if (featuredId && eligible.some((note) => note.id === featuredId)) return;
    const initial = pickFeaturedNote(eligible, null, seen.current);
    if (initial) {
      seen.current.add(initial.id);
      setFeaturedId(initial.id);
    }
  }, [eligible, featuredId]);

  useEffect(() => {
    const onVisibility = () => setPaused(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(() => {
    if (rotateTimer.current) window.clearTimeout(rotateTimer.current);
    const blocked = reducedMotion || composerOpen || paused || eligible.length < 2;
    if (blocked) return;
    rotateTimer.current = window.setTimeout(() => advance(true), FEATURED_ROTATE_MS);
    return () => {
      if (rotateTimer.current) window.clearTimeout(rotateTimer.current);
    };
    // Restart whenever the featured note, pause state, or eligible pool changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [composerOpen, eligible, featuredId, paused, reducedMotion, visible]);

  useEffect(() => () => clearTimers(), []);

  return (
    <header
      className="shop-sign"
      aria-labelledby="site-title"
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setPaused(document.hidden);
        }
      }}
    >
      <div className="sign-accent" aria-hidden="true" />
      <div className="sign-plate">
        <span className="screw screw-tl" aria-hidden="true" />
        <span className="screw screw-tr" aria-hidden="true" />
        <span className="screw screw-bl" aria-hidden="true" />
        <span className="screw screw-br" aria-hidden="true" />
        <p className="sign-eyebrow">The internet&apos;s wall of missing things</p>
        <h1 className="sign-kicker" id="site-title">
          Oh shit,
          <br />
          I don&apos;t have a...
        </h1>
        <div
          className="sign-featured"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(document.hidden)}
        >
          <p className={visible ? 'sign-phrase' : 'sign-phrase is-fading'}>{phrase}</p>
          <p className={visible ? 'sign-author' : 'sign-author is-fading'}>
            {author ? `— ${author}` : '\u00a0'}
          </p>
        </div>
        <p className="sign-moment">We&apos;ve all had that moment.</p>
        <p className="sign-prompt">What&apos;s missing from your life, project or toolbox?</p>
        <div className="sign-actions">
          <button type="button" className="sign-pin" onClick={onPin}>
            <PinIcon />
            Pin your missing thing
          </button>
          {eligible.length >= 2 ? (
            <button
              type="button"
              className="sign-shuffle"
              onClick={() => advance(true)}
            >
              Show me another one
              <ShuffleIcon />
            </button>
          ) : null}
        </div>
        <div className="sign-stats">
          <p className="note-count">{noteCountLabel(publishedCount)}</p>
        </div>
      </div>
    </header>
  );
}
