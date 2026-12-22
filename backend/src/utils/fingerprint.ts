import { createHmac } from 'node:crypto';
import { GetSecretValueCommand, SecretsManagerClient } from '@aws-sdk/client-secrets-manager';

const secrets = new SecretsManagerClient({});
let cachedSalt: string | undefined;

export async function fingerprintSalt(): Promise<string> {
  if (cachedSalt) return cachedSalt;
  const secretId = process.env.FINGERPRINT_SECRET_ARN;
  if (!secretId) throw new Error('FINGERPRINT_SECRET_ARN is not set');
  const result = await secrets.send(new GetSecretValueCommand({ SecretId: secretId }));
  if (!result.SecretString) throw new Error('Fingerprint secret is empty');
  cachedSalt = result.SecretString;
  return cachedSalt;
}

export function fingerprintFor(ip: string, userAgent: string, salt: string): string {
  return createHmac('sha256', salt).update(`${ip}\n${userAgent}`).digest('hex');
}
