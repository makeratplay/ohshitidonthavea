import { FormEvent, useState } from 'react';
import { PHRASE_MAX, STORY_MAX, validateAuthorName, validatePhrase, validateStory } from '@shared/validation';
import { ApiRequestError, createContribution } from '../../services/api';
import type { Contribution } from '@shared/types';

export function ContributionForm({ onPinned, onStart }: { onPinned: (note: Contribution) => void; onStart?: () => void }) {
  const [phrase, setPhrase] = useState('');
  const [story, setStory] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [company, setCompany] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    onStart?.();
    setSuccess('');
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
      const note = await createContribution({ phrase, story, authorName, company });
      onPinned(note);
      setPhrase('');
      setStory('');
      setSuccess(`Pinned “${note.phrase}” to the board.`);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : 'The note did not stick. Try again.');
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="desk" id="pin" aria-labelledby="pin-title">
      <form className="blank-note" onSubmit={onSubmit} noValidate>
        <p className="note-kicker">Your turn</p>
        <h2 id="pin-title">Oh shit, I don&apos;t have a</h2>
        <label>
          The missing thing
          <input
            name="phrase"
            value={phrase}
            maxLength={PHRASE_MAX}
            onChange={(event) => setPhrase(event.target.value)}
            placeholder="spare clamp"
            autoComplete="off"
          />
        </label>
        <label>
          A line about it <span>(optional)</span>
          <textarea
            name="story"
            value={story}
            maxLength={STORY_MAX}
            onChange={(event) => setStory(event.target.value)}
            placeholder="The one that was supposed to be in the truck."
            rows={3}
          />
        </label>
        <label>
          Name <span>(optional)</span>
          <input
            name="authorName"
            value={authorName}
            onChange={(event) => setAuthorName(event.target.value)}
            placeholder="someone in the shop"
            autoComplete="nickname"
          />
        </label>
        <label className="honeypot">
          Company
          <input name="company" value={company} onChange={(event) => setCompany(event.target.value)} tabIndex={-1} autoComplete="off" />
        </label>
        {error ? <p className="form-error" role="alert">{error}</p> : null}
        {success ? <p className="form-success" role="status">{success}</p> : null}
        <button className="button" type="submit" disabled={pending}>{pending ? 'Pinning…' : 'Pin it to the board'}</button>
      </form>
    </section>
  );
}
