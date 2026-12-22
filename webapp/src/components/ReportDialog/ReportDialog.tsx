import { FormEvent, useState } from 'react';
import type { Contribution, ReportReason } from '@shared/types';
import { ApiRequestError, reportContribution } from '../../services/api';

const REASONS: Array<{ id: ReportReason; label: string }> = [
  { id: 'spam', label: 'Spam' },
  { id: 'harassment', label: 'Harassment' },
  { id: 'personal-info', label: 'Personal information' },
  { id: 'other', label: 'Something else' },
];

export function ReportDialog({ note, onClose }: { note: Contribution; onClose: () => void }) {
  const [reason, setReason] = useState<ReportReason>('spam');
  const [detail, setDetail] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError('');
    try {
      await reportContribution(note.id, reason, detail);
      setDone(true);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : 'The report did not send.');
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="dialog-backdrop" role="presentation" onClick={onClose}>
      <div className="dialog" role="dialog" aria-modal="true" aria-labelledby="report-title" onClick={(event) => event.stopPropagation()}>
        <h2 id="report-title">Report this note</h2>
        <p className="note-kicker">Oh shit, I don&apos;t have a {note.phrase}</p>
        {done ? (
          <>
            <p role="status">Thanks. A moderator will look at it.</p>
            <button type="button" className="button" onClick={onClose}>Close</button>
          </>
        ) : (
          <form onSubmit={onSubmit}>
            <fieldset>
              <legend>Why should it come down?</legend>
              {REASONS.map((item) => (
                <label key={item.id} className="choice">
                  <input type="radio" name="reason" checked={reason === item.id} onChange={() => setReason(item.id)} />
                  {item.label}
                </label>
              ))}
            </fieldset>
            <label>
              Anything else <span>(optional)</span>
              <textarea value={detail} onChange={(event) => setDetail(event.target.value)} rows={3} />
            </label>
            {error ? <p className="form-error" role="alert">{error}</p> : null}
            <div className="dialog-actions">
              <button type="button" className="text-button" onClick={onClose}>Cancel</button>
              <button type="submit" className="button" disabled={pending}>{pending ? 'Sending…' : 'Send report'}</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
