import { FormEvent, useEffect, useId, useRef, useState } from 'react';
import { PHRASE_MAX, STORY_MAX, validateAuthorName, validatePhrase, validateStory } from '@shared/validation';
import type { Contribution } from '@shared/types';
import { ApiRequestError, createContribution } from '../../services/api';
import { reviewWantsPending } from '../../services/mock-api';
import { apiMode } from '../../services/config';
import { Dialog } from '../Dialog/Dialog';

const CONFIRMATIONS = [
  "Pinned! You're not the only one.",
  'Another thing missing. Welcome to the club.',
  'Officially on the wall.',
];

export function ContributionNote({
  open,
  onOpen,
  onClose,
  onStart,
  onPinned,
  onPending,
}: {
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  onStart?: () => void;
  onPinned: (note: Contribution, message: string) => void;
  onPending: (message: string) => void;
}) {
  const [phrase, setPhrase] = useState('');
  const [story, setStory] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [company, setCompany] = useState('');
  const [showStory, setShowStory] = useState(false);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const phraseId = useId();
  const nameId = useId();
  const storyId = useId();
  const firstField = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) firstField.current?.focus();
  }, [open]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (pending) return;
    onStart?.();
    const phraseCheck = validatePhrase(phrase);
    const storyCheck = validateStory(story);
    const nameCheck = validateAuthorName(authorName);
    const issue = phraseCheck.issue || storyCheck.issue || nameCheck.issue;
    if (issue) {
      setError(issue.message);
      return;
    }
    setPending(true);
    setError('');
    try {
      const note = await createContribution({
        phrase,
        story: showStory ? story : undefined,
        authorName: authorName.trim() || 'Anonymous',
        company,
      });
      if ((apiMode() === 'mock' && reviewWantsPending()) || note.status !== 'published') {
        onPending('Pinned for review. A moderator will look before it goes on the wall.');
        setPhrase('');
        setStory('');
        setAuthorName('');
        setShowStory(false);
        onClose();
        return;
      }
      const message = CONFIRMATIONS[note.phrase.length % CONFIRMATIONS.length];
      onPinned(note, message);
      setPhrase('');
      setStory('');
      setAuthorName('');
      setShowStory(false);
      onClose();
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : 'The note did not stick. Try again.');
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <article className="note blank-note" id="pin">
        <span className="pin pin-black" aria-hidden="true" />
        <button type="button" className="blank-invite" onClick={onOpen}>
          <span className="blank-title">Your turn!</span>
          <span className="composer-kicker">Oh shit, I don&apos;t have a...</span>
          <span className="blank-line">Complete the sentence</span>
          <span className="blank-cta">+ Pin a note</span>
        </button>
      </article>
      {open ? (
        <Dialog titleId="composer-title" title="Oh shit, I don't have a..." onClose={onClose}>
          <form className="composer-form" onSubmit={onSubmit} noValidate>
            <label className="sr-only" htmlFor={phraseId}>The missing thing</label>
            <input
              ref={firstField}
              id={phraseId}
              name="phrase"
              value={phrase}
              maxLength={PHRASE_MAX}
              onChange={(event) => setPhrase(event.target.value)}
              placeholder="a 10mm socket"
              autoComplete="off"
              autoFocus
            />
            <label className="sr-only" htmlFor={nameId}>Name</label>
            <input
              id={nameId}
              name="authorName"
              value={authorName}
              onChange={(event) => setAuthorName(event.target.value)}
              placeholder="Name (optional)"
              autoComplete="nickname"
            />
            {showStory ? (
              <>
                <label className="sr-only" htmlFor={storyId}>A little context</label>
                <textarea
                  id={storyId}
                  name="story"
                  value={story}
                  maxLength={STORY_MAX}
                  onChange={(event) => setStory(event.target.value)}
                  placeholder="A little context (optional)"
                  rows={3}
                />
              </>
            ) : (
              <button type="button" className="text-button" onClick={() => setShowStory(true)}>
                Add context
              </button>
            )}
            <div className="honeypot" aria-hidden="true" hidden>
              <label>
                Company
                <input name="company" value={company} onChange={(event) => setCompany(event.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" />
              </label>
            </div>
            {error ? <p className="form-error" role="alert">{error}</p> : null}
            <div className="composer-actions">
              <button className="button" type="submit" disabled={pending}>{pending ? 'Pinning…' : 'Pin it'}</button>
            </div>
          </form>
        </Dialog>
      ) : null}
    </>
  );
}
