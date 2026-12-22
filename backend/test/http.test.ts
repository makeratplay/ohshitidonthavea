import assert from 'node:assert/strict';
import test from 'node:test';
import type { APIGatewayProxyEventV2 } from 'aws-lambda';
import { assertSameSiteWrite, parseBody } from '../src/middleware/http';
import { ApiError } from '../src/utils/errors';

function event(partial: Partial<APIGatewayProxyEventV2> & { method?: string; site?: string }): APIGatewayProxyEventV2 {
  return {
    headers: partial.site ? { 'sec-fetch-site': partial.site } : {},
    body: partial.body,
    isBase64Encoded: false,
    requestContext: { http: { method: partial.method || 'POST' } },
  } as APIGatewayProxyEventV2;
}

test('cross-site writes are refused and a missing header is allowed', () => {
  assert.doesNotThrow(() => assertSameSiteWrite(event({ method: 'POST' })));
  assert.doesNotThrow(() => assertSameSiteWrite(event({ method: 'POST', site: 'same-origin' })));
  assert.doesNotThrow(() => assertSameSiteWrite(event({ method: 'GET', site: 'cross-site' })));
  assert.throws(() => assertSameSiteWrite(event({ method: 'POST', site: 'cross-site' })), ApiError);
});

test('request bodies must be JSON objects', () => {
  assert.deepEqual(parseBody(event({ body: '{"phrase":"a clamp"}' })), { phrase: 'a clamp' });
  assert.throws(() => parseBody(event({ body: '[]' })), ApiError);
  assert.throws(() => parseBody(event({ body: 'nope' })), ApiError);
});
