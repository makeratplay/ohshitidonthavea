import assert from 'node:assert/strict';
import test from 'node:test';
import type { APIGatewayProxyEventV2 } from 'aws-lambda';
import { assertSameSiteWrite, parseBody } from '../src/middleware/http';
import { ApiError } from '../src/utils/errors';

function event(partial: Partial<APIGatewayProxyEventV2> & { method?: string; site?: string; origin?: string }): APIGatewayProxyEventV2 {
  const headers: Record<string, string> = {};
  if (partial.site) headers['sec-fetch-site'] = partial.site;
  if (partial.origin) headers.origin = partial.origin;
  return {
    headers,
    body: partial.body,
    isBase64Encoded: false,
    requestContext: { http: { method: partial.method || 'POST' } },
  } as APIGatewayProxyEventV2;
}

test('cross-site writes are refused unless the Origin is an allowed board host', () => {
  process.env.ALLOWED_ORIGINS = 'https://ohshitidonthavea.com,https://main.d2lwo8m5za8fe8.amplifyapp.com';
  assert.doesNotThrow(() => assertSameSiteWrite(event({ method: 'POST' })));
  assert.doesNotThrow(() => assertSameSiteWrite(event({ method: 'POST', site: 'same-origin' })));
  assert.doesNotThrow(() => assertSameSiteWrite(event({ method: 'GET', site: 'cross-site' })));
  assert.doesNotThrow(() => assertSameSiteWrite(event({
    method: 'POST',
    site: 'cross-site',
    origin: 'https://main.d2lwo8m5za8fe8.amplifyapp.com',
  })));
  assert.throws(() => assertSameSiteWrite(event({ method: 'POST', site: 'cross-site' })), ApiError);
  assert.throws(() => assertSameSiteWrite(event({
    method: 'POST',
    site: 'cross-site',
    origin: 'https://evil.example',
  })), ApiError);
});

test('request bodies must be JSON objects', () => {
  assert.deepEqual(parseBody(event({ body: '{"phrase":"a clamp"}' })), { phrase: 'a clamp' });
  assert.throws(() => parseBody(event({ body: '[]' })), ApiError);
  assert.throws(() => parseBody(event({ body: 'nope' })), ApiError);
});
