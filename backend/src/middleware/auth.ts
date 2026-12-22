import type { APIGatewayProxyEventV2WithJWTAuthorizer } from 'aws-lambda';
import { ApiError } from '../utils/errors';

export function requireAdmin(event: APIGatewayProxyEventV2WithJWTAuthorizer): string {
  const sub = event.requestContext.authorizer?.jwt?.claims?.sub;
  if (typeof sub !== 'string' || !sub) {
    throw new ApiError(401, 'unauthorized', 'Sign in as a moderator to open the desk.');
  }
  return sub;
}
