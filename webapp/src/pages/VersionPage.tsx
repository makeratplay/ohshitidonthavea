import { useEffect, useState } from 'react';
import type { DeployVersion } from '@shared/types';
import { formatDeployedLocal, frontendVersion } from '../lib/deploy-info';
import { ApiRequestError, loadBackendVersion } from '../services/api';
import { apiMode } from '../services/config';

function DeployCard({ title, info }: { title: string; info: DeployVersion }) {
  return (
    <section className="version-card">
      <h2>{title}</h2>
      <p>Environment {info.environment}</p>
      <p>Git SHA {info.gitSha}</p>
      <p>Deployed</p>
      <p>{formatDeployedLocal(info.deployedAt)}</p>
      <p>{info.deployedAt || 'Unknown'}</p>
    </section>
  );
}

export function VersionPage() {
  const frontend = frontendVersion();
  const mock = apiMode() === 'mock';
  const [backend, setBackend] = useState<DeployVersion | null>(mock ? frontend : null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(!mock);

  useEffect(() => {
    document.title = 'Version';
  }, []);

  useEffect(() => {
    if (mock) return;
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const info = await loadBackendVersion();
        if (!cancelled) setBackend(info);
      } catch (err) {
        if (!cancelled) setError(err instanceof ApiRequestError ? err.message : 'The backend deploy did not load.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [mock]);

  return (
    <main className="admin version-page">
      <p><a href="/">Back to the wall</a></p>
      <h1>Version</h1>
      <DeployCard title="Frontend deploy" info={frontend} />
      {loading ? <p>Reading the backend deploy…</p> : null}
      {error ? <p className="form-error" role="alert">{error}</p> : null}
      {backend ? <DeployCard title="Backend deploy" info={backend} /> : null}
    </main>
  );
}
