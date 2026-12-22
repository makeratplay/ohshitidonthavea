import type { APIGatewayProxyHandlerV2WithJWTAuthorizer } from 'aws-lambda';
import { requireAdmin } from '../../middleware/auth';
import { assertSameSiteWrite, handleError, parseBody } from '../../middleware/http';
import { listReports, moderateContribution } from '../../services/admin-service';
import { ApiError, json } from '../../utils/errors';
import { log } from '../../utils/log';

export const handler: APIGatewayProxyHandlerV2WithJWTAuthorizer = async (event) => {
  const requestId = event.requestContext.requestId;
  try {
    assertSameSiteWrite(event);
    const admin = requireAdmin(event);
    const method = event.requestContext.http.method;
    const path = event.rawPath;
    if (method === 'GET' && path === '/admin/reports') {
      log('info', 'admin_reports', { requestId, admin });
      return json(200, await listReports());
    }
    const match = path.match(/^\/admin\/contributions\/([^/]+)\/decision$/);
    if (method === 'POST' && match) {
      const body = parseBody(event);
      log('info', 'admin_decision', { requestId, admin, contributionId: match[1], decision: body.decision });
      return json(200, { contribution: await moderateContribution(match[1], body.decision) });
    }
    throw new ApiError(404, 'not_found', 'That moderator route does not exist.');
  } catch (error) {
    return handleError(error, requestId);
  }
};
