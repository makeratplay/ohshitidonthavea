import { FormEvent, useEffect, useState } from 'react';
import type { AdminReport } from '@shared/types';
import { apiMode } from '../../services/config';
import { ApiRequestError, listReports, moderateContribution } from '../../services/api';
import { signInModerator, signOutModerator } from '../../services/auth';

export function AdminDesk() {
  const mock = apiMode() === 'mock';
  const [signedIn, setSignedIn] = useState(mock);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [reports, setReports] = useState<AdminReport[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function refresh() {
    setLoading(true);
    setError('');
    try {
      setReports(await listReports());
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : 'The desk did not load.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (signedIn) void refresh();
  }, [signedIn]);

  async function onSignIn(event: FormEvent) {
    event.preventDefault();
    setError('');
    try {
      await signInModerator(email, password);
      setSignedIn(true);
    } catch {
      setError('That sign-in did not work.');
    }
  }

  async function decide(id: string, decision: 'keep' | 'remove') {
    setError('');
    try {
      await moderateContribution(id, decision);
      await refresh();
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : 'That decision did not save.');
    }
  }

  return (
    <main className="admin">
      <p className="eyebrow"><a href="/">Back to the board</a></p>
      <h1>Moderator desk</h1>
      {mock ? <p className="banner">Sample desk. Reports stay in this browser until the live API is connected.</p> : null}
      {!signedIn ? (
        <form className="blank-note" onSubmit={onSignIn}>
          <label>
            Email
            <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="username" />
          </label>
          <label>
            Password
            <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" />
          </label>
          {error ? <p className="form-error" role="alert">{error}</p> : null}
          <button className="button" type="submit">Sign in</button>
        </form>
      ) : (
        <>
          {!mock ? <button type="button" className="text-button" onClick={() => { signOutModerator(); setSignedIn(false); }}>Sign out</button> : null}
          {loading ? <p>Reading reports…</p> : null}
          {error ? <p className="form-error" role="alert">{error}</p> : null}
          {!loading && reports.length === 0 ? <p>No open reports. The board is quiet.</p> : null}
          <ul className="report-list">
            {reports.map((report) => (
              <li key={`${report.contributionId}-${report.createdAt}`}>
                <p className="note-kicker">Oh shit, I don&apos;t have a</p>
                <h2>{report.phrase}</h2>
                {report.story ? <p>{report.story}</p> : null}
                <p>{report.authorName} · {report.reason} · {report.status}</p>
                {report.detail ? <p>{report.detail}</p> : null}
                <div className="dialog-actions">
                  <button type="button" className="button" onClick={() => decide(report.contributionId, 'keep')}>Keep it up</button>
                  <button type="button" className="text-button" onClick={() => decide(report.contributionId, 'remove')}>Take it down</button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </main>
  );
}
