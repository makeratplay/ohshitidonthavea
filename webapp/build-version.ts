import { execSync } from 'node:child_process';

function gitHead(): string {
  try {
    return execSync('git rev-parse HEAD', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return '';
  }
}

export function shortSha(value: string): string {
  const trimmed = value.trim();
  return trimmed ? trimmed.slice(0, 7) : 'unknown';
}

export function resolveGitSha(): string {
  return shortSha(process.env.AWS_COMMIT_ID || process.env.GITHUB_SHA || process.env.GIT_SHA || gitHead());
}

export function resolveEnvironment(): string {
  if (process.env.VITE_API_MODE === 'aws' || process.env.AWS_BRANCH === 'main') return 'prod';
  return 'local';
}

export function resolveDeployedAt(): string {
  return process.env.DEPLOYED_AT || new Date().toISOString();
}

export function frontendBuildDefines(): Record<string, string> {
  return {
    __APP_GIT_SHA__: JSON.stringify(resolveGitSha()),
    __APP_DEPLOYED_AT__: JSON.stringify(resolveDeployedAt()),
    __APP_ENVIRONMENT__: JSON.stringify(resolveEnvironment()),
  };
}
