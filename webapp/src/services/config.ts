export type ApiMode = 'mock' | 'aws';

export function apiMode(): ApiMode {
  return import.meta.env.VITE_API_MODE === 'aws' ? 'aws' : 'mock';
}

export function apiBaseUrl(): string {
  return (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
}

export function cognitoConfig() {
  return {
    region: import.meta.env.VITE_AWS_REGION || '',
    userPoolId: import.meta.env.VITE_COGNITO_USER_POOL_ID || '',
    clientId: import.meta.env.VITE_COGNITO_CLIENT_ID || '',
  };
}
