import { FormEvent, useEffect, useId, useMemo, useRef, useState } from 'react';
import { COMPOSER_PAPER_STYLES, PAPER_STYLE_LABELS, type PaperStyle } from '@shared/paper';
import { LOCATION_MAX, PHRASE_MAX, STORY_MAX, validateAuthorName, validateDiscovery, validateLocation, validatePaperStyle, validatePhrase, validateStory } from '@shared/validation';
import { DISCOVERY_SOURCE_LABELS, DISCOVERY_SOURCES, type Contribution, type DiscoverySource } from '@shared/types';
import { ApiRequestError, createContribution } from '../../services/api';
import { reviewWantsPending } from '../../services/mock-api';
import { apiMode } from '../../services/config';
import { randomPaperStyle } from '../../lib/note-style';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { createPortal } from 'react-dom';

const PLACEHOLDERS = [
  'clue what I\'m doing...',
  '10mm socket...',
  'plan B...',
  'good excuse...',
  'garage big enough for all my stuff...',
];

export interface PinFlightStart {
  from: DOMRect;
  paperStyle: PaperStyle;
  phrase: string;
  authorName: string;
  location?: string;
  story?: string;
}

interface Draft {
  phrase: string;
  authorName: string;
  location: string;
  story: string;
  paperStyle: PaperStyle;
  storyOpen: boolean;
  discoveredVia: DiscoverySource | '';
  discoveredViaOther: string;
}

function emptyDraft(): Draft {
  return {
    phrase: '',
    authorName: '',
    location: '',
    story: '',
    paperStyle: randomPaperStyle(),
    storyOpen: false,
    discoveredVia: '',
    discoveredViaOther: '',
  };
}

export function ContributionNote({
  open,
  onClose,
  onStart,
  onOptimistic,
  onPinned,
  onFailed,
  onPending,
}: {
  open: boolean;
  onClose: () => void;
  onStart?: () => void;
  onOptimistic: (note: Contribution, flight?: PinFlightStart) => void;
  onPinned: (tempId: string, note: Contribution, message: string) => void;
  onFailed: (tempId: string, message: string, reopen?: boolean) => void;
  onPending: (message: string) => void;
}) {
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [placeholder, setPlaceholder] = useState(PLACEHOLDERS[0]);
  const [company, setCompany] = useState('');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const phraseId = useId();
  const nameId = useId();
  const locationId = useId();
  const discoveryOtherId = useId();
  const storyId = useId();
  const paperRef = useRef<HTMLDivElement>(null);
  const phraseRef = useRef<HTMLTextAreaElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const coarsePointer = useMediaQuery('(pointer: coarse)');
  const narrow = useMediaQuery('(max-width: 820px)');
  const skipAutoFocus = coarsePointer || narrow;
  const openedRef = useRef(false);

  const phraseLength = draft.phrase.length;
  const overLimit = phraseLength > PHRASE_MAX;
  const nearLimit = phraseLength >= PHRASE_MAX - 12;
  const canSubmit = draft.phrase.trim().length > 0 && !overLimit && !pending;

  useFocusTrap(open, panel, () => {
    if (!pending) onClose();
  }, { closeOnEscape: !pending, initialFocus: skipAutoFocus ? 'none' : 'first' });

  useEffect(() => {
    if (!open) {
      openedRef.current = false;
      return;
    }
    if (openedRef.current) return;
    openedRef.current = true;
    setPlaceholder(PLACEHOLDERS[Math.floor(Math.random() * PLACEHOLDERS.length)]);
    setError('');
  }, [open]);

  useEffect(() => {
    if (!open || skipAutoFocus) return;
    const timer = window.setTimeout(() => phraseRef.current?.focus(), 20);
    return () => window.clearTimeout(timer);
  }, [open, skipAutoFocus]);

  const paperClass = useMemo(() => `composer-paper paper-${draft.paperStyle}`, [draft.paperStyle]);

  function update<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function clearDraft() {
    setDraft(emptyDraft());
    setCompany('');
    setError('');
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (pending) return;
    onStart?.();
    const phraseCheck = validatePhrase(draft.phrase);
    const nameCheck = validateAuthorName(draft.authorName);
    const locationCheck = validateLocation(draft.location);
    const storyCheck = validateStory(draft.story);
    const paperCheck = validatePaperStyle(draft.paperStyle);
    const discoveryCheck = validateDiscovery(draft.discoveredVia, draft.discoveredViaOther);
    const issue = phraseCheck.issue || nameCheck.issue || locationCheck.issue || storyCheck.issue || paperCheck.issue || discoveryCheck.issue;
    if (overLimit) {
      setError(`Keep it to ${PHRASE_MAX} characters.`);
      return;
    }
    if (issue) {
      setError(issue.message);
      return;
    }
    setPending(true);
    setError('');
    const tempId = `pending-${crypto.randomUUID()}`;
    const optimistic: Contribution = {
      id: tempId,
      layoutId: tempId,
      phrase: phraseCheck.phrase,
      story: storyCheck.story,
      authorName: nameCheck.authorName,
      ...(locationCheck.location ? { location: locationCheck.location } : {}),
      paperStyle: paperCheck.paperStyle ?? draft.paperStyle,
      createdAt: new Date().toISOString(),
      reactions: { same: 0, oof: 0, ha: 0 },
      status: 'published',
      viewerReactions: [],
    };
    const from = paperRef.current?.getBoundingClientRect();
    const flight = from ? {
      from,
      paperStyle: draft.paperStyle,
      phrase: optimistic.phrase,
      authorName: optimistic.authorName,
      location: optimistic.location,
      story: optimistic.story,
    } : undefined;
    onOptimistic(optimistic, flight);
    onClose();
    try {
      const note = await createContribution({
        phrase: draft.phrase,
        story: draft.story,
        authorName: draft.authorName.trim() || 'Anonymous',
        location: draft.location,
        paperStyle: draft.paperStyle,
        ...(draft.discoveredVia ? { discoveredVia: draft.discoveredVia } : {}),
        discoveredViaOther: draft.discoveredViaOther,
        company,
      });
      if ((apiMode() === 'mock' && reviewWantsPending()) || note.status !== 'published') {
        onFailed(optimistic.id, 'Pinned for review. A moderator will look before it goes on the wall.', false);
        onPending('Pinned for review. A moderator will look before it goes on the wall.');
        clearDraft();
        return;
      }
      onPinned(optimistic.id, { ...note, layoutId: optimistic.layoutId }, "Well, at least now the internet knows what you're missing.");
      clearDraft();
    } catch (err) {
      const fallback = "Well, shit. We couldn't pin your note. Give it another try.";
      const message = err instanceof ApiRequestError && err.status < 500 && err.message ? err.message : fallback;
      onFailed(optimistic.id, message, true);
    } finally {
      setPending(false);
    }
  }

  if (!open) return null;

  return createPortal(
    <div
      className="pin-dialog-backdrop"
      role="presentation"
      onClick={() => {
        if (!pending) onClose();
      }}
    >
      <div
        ref={panel}
        className="pin-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="composer-title"
        aria-describedby="composer-help"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          className="pin-dialog-close"
          onClick={() => {
            if (!pending) onClose();
          }}
          aria-label="Close"
          disabled={pending}
        >
          ×
        </button>
        <h2 id="composer-title">What&apos;s missing?</h2>
        <p id="composer-help" className="pin-dialog-help">Complete the sentence and add it to the wall.</p>
        <form className="composer-form pin-composer" onSubmit={onSubmit} noValidate>
          <div ref={paperRef} className={paperClass}>
            <span className="pin pin-red composer-pin" aria-hidden="true" />
            <p className="composer-prefix">Oh shit, I don&apos;t have a...</p>
            <label className="sr-only" htmlFor={phraseId}>The missing thing</label>
            <textarea
              ref={phraseRef}
              id={phraseId}
              name="phrase"
              className="composer-phrase"
              value={draft.phrase}
              rows={3}
              placeholder={placeholder}
              autoComplete="off"
              spellCheck
              onChange={(event) => update('phrase', event.target.value)}
            />
            <p className={overLimit ? 'composer-count is-over' : nearLimit ? 'composer-count is-near' : 'composer-count'}>
              {phraseLength}/{PHRASE_MAX}
            </p>
            {overLimit ? <p className="composer-limit" role="alert">Keep it to {PHRASE_MAX} characters.</p> : null}
            <div className="composer-sign">
              <span aria-hidden="true">—</span>
              <label className="sr-only" htmlFor={nameId}>Your name, optional</label>
              <input
                id={nameId}
                name="authorName"
                value={draft.authorName}
                placeholder="Your name (optional)"
                autoComplete="nickname"
                onChange={(event) => update('authorName', event.target.value)}
              />
            </div>
            <div className="composer-place">
              <label className="sr-only" htmlFor={locationId}>Your location, optional</label>
              <input
                id={locationId}
                name="location"
                value={draft.location}
                maxLength={LOCATION_MAX + 8}
                placeholder="City, state, or country (optional)"
                autoComplete="off"
                onChange={(event) => update('location', event.target.value)}
              />
            </div>
            <p className="composer-place-hint">Country, state, city — whatever you like.</p>
          </div>

          <fieldset className="paper-picker">
            <legend>Pick your paper</legend>
            <div className="paper-swatches">
              {COMPOSER_PAPER_STYLES.map((style) => (
                <label key={style} className={style === draft.paperStyle ? 'paper-swatch is-selected' : 'paper-swatch'}>
                  <input
                    type="radio"
                    name="paperStyle"
                    value={style}
                    checked={style === draft.paperStyle}
                    onChange={() => update('paperStyle', style)}
                  />
                  <span className={`paper-swatch-face paper-${style}`} aria-hidden="true" />
                  <span className="sr-only">{PAPER_STYLE_LABELS[style]}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <button
            type="button"
            className="story-toggle"
            aria-expanded={draft.storyOpen}
            aria-controls={storyId}
            onClick={() => update('storyOpen', !draft.storyOpen)}
          >
            {draft.storyOpen ? 'Hide the story' : "+ There's a story behind this..."}
          </button>
          {draft.storyOpen ? (
            <div className="story-editor">
              <label htmlFor={storyId}>A little context</label>
              <textarea
                id={storyId}
                name="story"
                rows={3}
                value={draft.story}
                placeholder="Sometimes the missing thing is only half the story."
                onChange={(event) => update('story', event.target.value)}
              />
              <p className="composer-count">{draft.story.length}/{STORY_MAX}</p>
            </div>
          ) : null}

          <fieldset className="discovery-picker">
            <legend>How did you find this website? <span>optional</span></legend>
            {DISCOVERY_SOURCES.map((source) => (
              <label key={source}>
                <input
                  type="radio"
                  name="discoveredVia"
                  value={source}
                  checked={draft.discoveredVia === source}
                  onChange={() => update('discoveredVia', source)}
                />
                {DISCOVERY_SOURCE_LABELS[source]}
              </label>
            ))}
            {draft.discoveredVia === 'other' ? (
              <div className="discovery-other">
                <label htmlFor={discoveryOtherId}>Where did you find it?</label>
                <input
                  id={discoveryOtherId}
                  name="discoveredViaOther"
                  value={draft.discoveredViaOther}
                  placeholder="A friend, a search, a shop..."
                  autoComplete="off"
                  onChange={(event) => update('discoveredViaOther', event.target.value)}
                />
              </div>
            ) : null}
          </fieldset>

          <div className="honeypot" aria-hidden="true" hidden>
            <label>
              Company
              <input name="company" value={company} onChange={(event) => setCompany(event.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" />
            </label>
          </div>
          {error ? <p className="form-error" role="alert">{error}</p> : null}
          <button className="pin-submit" type="submit" disabled={!canSubmit}>
            {pending ? 'Pinning your note...' : 'Pin it to the board'}
          </button>
          <p className="pin-microcopy">Funny, serious, ridiculous or painfully relatable.</p>
        </form>
      </div>
    </div>,
    document.body,
  );
}
