import { useEffect, useState } from 'react';
import type { Contribution } from '@shared/types';
import { ApiRequestError, previewRemoval, removeNote } from '../services/api';

export function RemovePage() {
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id') || '';
  const token = params.get('token') || '';
  const [note, setNote] = useState<Contribution | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [removed, setRemoved] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const contribution = await previewRemoval(id, token);
        if (!cancelled) {
          setNote(contribution);
          setRemoved(contribution.status === 'removed');
        }
      } catch (err) {
        if (!cancelled) setError(err instanceof ApiRequestError ? err.message : 'That removal page did not load.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [id, token]);

  async function onRemove() {
    setError('');
    try {
      const contribution = await removeNote(id, token);
      setNote(contribution);
      setRemoved(true);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : 'That note could not be taken down.');
    }
  }

  return (
    <main className="admin">
      <p><a href="/">Back to the wall</a></p>
      <h1>Remove this note</h1>
      {loading ? <p>Reading the note…</p> : null}
      {error ? <p className="form-error" role="alert">{error}</p> : null}
      {note ? (
        <div className="blank-note">
          <p className="note-kicker">Oh shit, I don&apos;t have a</p>
          <h2>{note.phrase}</h2>
          {note.story ? <p>{note.story}</p> : null}
          <p>— {note.authorName}</p>
          {note.location ? <p>{note.location}</p> : null}
          {removed ? <p>This note is off the wall.</p> : (
            <button type="button" className="button" onClick={() => void onRemove()}>Take it down</button>
          )}
        </div>
      ) : null}
    </main>
  );
}
