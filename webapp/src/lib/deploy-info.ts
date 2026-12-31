import type { DeployVersion } from '@shared/types';

declare const __APP_GIT_SHA__: string;
declare const __APP_DEPLOYED_AT__: string;
declare const __APP_ENVIRONMENT__: string;

export function frontendVersion(): DeployVersion {
  return {
    environment: typeof __APP_ENVIRONMENT__ === 'string' ? __APP_ENVIRONMENT__ : 'local',
    gitSha: typeof __APP_GIT_SHA__ === 'string' ? __APP_GIT_SHA__ : 'unknown',
    deployedAt: typeof __APP_DEPLOYED_AT__ === 'string' ? __APP_DEPLOYED_AT__ : '',
  };
}

export function formatDeployedLocal(iso: string): string {
  const date = new Date(iso);
  if (!iso || Number.isNaN(date.getTime())) return iso || 'Unknown';
  const weekday = new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(date);
  const month = new Intl.DateTimeFormat('en-US', { month: 'short' }).format(date);
  const day = new Intl.DateTimeFormat('en-US', { day: 'numeric' }).format(date);
  const year = new Intl.DateTimeFormat('en-US', { year: 'numeric' }).format(date);
  const time = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' }).format(date);
  return `${weekday}, ${month} ${day}, ${year} at ${time}`;
}
