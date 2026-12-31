import type { DeployVersion } from '../../shared/types';

function shortSha(value: string | undefined): string {
  const trimmed = (value || '').trim();
  return trimmed ? trimmed.slice(0, 7) : 'unknown';
}

export function backendVersion(): DeployVersion {
  return {
    environment: process.env.ENVIRONMENT || 'prod',
    gitSha: shortSha(process.env.GIT_SHA),
    deployedAt: process.env.DEPLOYED_AT || '',
  };
}
