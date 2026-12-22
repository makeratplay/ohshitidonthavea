import type { APIGatewayProxyEventV2 } from 'aws-lambda';
import { ApiError, json } from '../utils/errors';
import { log } from '../utils/log';

const WRITE_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

function allowedOrigins(): string[] {
  return (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean);
}

export function assertSameSiteWrite(event: APIGatewayProxyEventV2): void {
  const method = event.requestContext.http.method.toUpperCase();
  if (!WRITE_METHODS.has(method)) return;
  const site = header(event, 'sec-fetch-site');
  if (!site || site === 'same-origin' || site === 'none') return;
  // Amplify Hosting and the HTTP API are different origins, so browsers send cross-site.
  const origin = header(event, 'origin');
  if (site === 'cross-site' && origin && allowedOrigins().includes(origin)) return;
  throw new ApiError(403, 'cross_site', 'This request did not come from the board.');
}

export function header(event: APIGatewayProxyEventV2, name: string): string | undefined {
  const headers = event.headers || {};
  const match = Object.keys(headers).find((key) => key.toLowerCase() === name.toLowerCase());
  return match ? headers[match] : undefined;
}

export function parseBody(event: APIGatewayProxyEventV2): Record<string, unknown> {
  if (!event.body) return {};
  try {
    const parsed = JSON.parse(event.isBase64Encoded ? Buffer.from(event.body, 'base64').toString('utf8') : event.body);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new ApiError(400, 'invalid_json', 'Send a JSON object.');
    }
    return parsed as Record<string, unknown>;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(400, 'invalid_json', 'Send a JSON object.');
  }
}

export function clientIp(event: APIGatewayProxyEventV2): string {
  return event.requestContext.http.sourceIp || 'unknown';
}

export function handleError(error: unknown, requestId: string) {
  if (error instanceof ApiError) {
    log('warn', 'request_rejected', { requestId, code: error.code, statusCode: error.statusCode });
    return json(error.statusCode, error.body());
  }
  log('error', 'request_failed', { requestId, error: error instanceof Error ? error.message : 'unknown' });
  return json(500, { error: 'The board could not finish that request.', code: 'internal' });
}
