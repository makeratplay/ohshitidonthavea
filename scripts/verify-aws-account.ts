import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const PROFILE = 'makeratplay';
const DEFAULT_REGION = 'us-east-1';

function readExpected(): { accountId: string; region: string } {
  const secrets = path.join(__dirname, '../secrets/.env');
  const values: Record<string, string> = {};
  if (fs.existsSync(secrets)) {
    for (const raw of fs.readFileSync(secrets, 'utf8').split(/\r?\n/)) {
      const line = raw.trim();
      if (!line || line.startsWith('#')) continue;
      const eq = line.indexOf('=');
      if (eq <= 0) continue;
      values[line.slice(0, eq).trim()] = line.slice(eq + 1).trim();
    }
  }
  const accountId = process.env.EXPECTED_AWS_ACCOUNT_ID || values.EXPECTED_AWS_ACCOUNT_ID || '';
  const region = process.env.EXPECTED_AWS_REGION || values.EXPECTED_AWS_REGION || '';
  if (!/^\d{12}$/.test(accountId) || !region) {
    throw new Error('Set EXPECTED_AWS_ACCOUNT_ID and EXPECTED_AWS_REGION in secrets/.env after checking the makeratplay profile.');
  }
  return { accountId, region };
}

function aws(args: string[]): string {
  return execFileSync('aws', [...args, '--profile', PROFILE], { encoding: 'utf8' }).trim();
}

function configuredRegion(): string {
  try {
    return aws(['configure', 'get', 'region']);
  } catch {
    return '';
  }
}

const expected = readExpected();
const identity = JSON.parse(aws(['sts', 'get-caller-identity', '--output', 'json'])) as { Account: string; Arn: string };
const profileRegion = configuredRegion();
const region = profileRegion || process.env.AWS_REGION || process.env.CDK_DEFAULT_REGION || DEFAULT_REGION;

if (identity.Account !== expected.accountId) {
  throw new Error(`Refusing to continue. Profile ${PROFILE} is account ${identity.Account}, expected ${expected.accountId}.`);
}
if (region !== expected.region) {
  throw new Error(`Refusing to continue. Resolved region is ${region}, expected ${expected.region}.`);
}

console.log(JSON.stringify({
  profile: PROFILE,
  account: identity.Account,
  region,
  configuredRegion: profileRegion || null,
  arn: identity.Arn,
}));
