import assert from 'node:assert/strict';
import test from 'node:test';
import { backendVersion } from '../src/version';

test('backend version reads the deploy environment baked into Lambda', () => {
  process.env.ENVIRONMENT = 'prod';
  process.env.GIT_SHA = '38cdc74deadbeef';
  process.env.DEPLOYED_AT = '2026-12-07T00:15:09.174Z';
  assert.deepEqual(backendVersion(), {
    environment: 'prod',
    gitSha: '38cdc74',
    deployedAt: '2026-12-07T00:15:09.174Z',
  });
});
