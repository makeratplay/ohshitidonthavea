import type { APIGatewayProxyEventV2, APIGatewayProxyHandlerV2 } from 'aws-lambda';
import type { BoardSort, CreateContributionRequest } from '../../../../shared/types';
import { requireAdmin } from '../../middleware/auth';
import { assertSameSiteWrite, clientIp, handleError, header, parseBody } from '../../middleware/http';
import { listReports, moderateContribution } from '../../services/admin-service';
import { createContribution, listContributions } from '../../services/contribution-service';
import { reactToContribution } from '../../services/reaction-service';
import { previewRemoval, removeWithToken } from '../../services/removal-service';
import { reportContribution } from '../../services/report-service';
import { getStatistics, visit } from '../../services/statistics-service';
import { backendVersion } from '../../version';
import { ApiError, json } from '../../utils/errors';
import { fingerprintFor, fingerprintSalt } from '../../utils/fingerprint';
import { log } from '../../utils/log';

async function visitorFingerprint(event: APIGatewayProxyEventV2): Promise<string> {
  const salt = await fingerprintSalt();
  return fingerprintFor(clientIp(event), header(event, 'user-agent') || '', salt);
}

export const handler: APIGatewayProxyHandlerV2 = async (event) => {
  const requestId = event.requestContext.requestId;
  try {
    assertSameSiteWrite(event);
    const method = event.requestContext.http.method;
    const path = event.rawPath;

    if (method === 'GET' && path === '/version') return json(200, backendVersion());

    if (method === 'GET' && path === '/contributions') {
      const sort = event.queryStringParameters?.sort === 'top' ? 'top' : 'new';
      const cursor = event.queryStringParameters?.cursor;
      return json(200, await listContributions(sort as BoardSort, cursor));
    }
    if (method === 'POST' && path === '/contributions') {
      const body = parseBody(event) as unknown as CreateContributionRequest;
      return json(201, { contribution: await createContribution(body, await visitorFingerprint(event)) });
    }

    const removalMatch = path.match(/^\/contributions\/([^/]+)\/removal$/);
    if (removalMatch && method === 'GET') {
      return json(200, { contribution: await previewRemoval(removalMatch[1], event.queryStringParameters?.token) });
    }
    if (removalMatch && method === 'POST') {
      const body = parseBody(event);
      return json(200, { contribution: await removeWithToken(removalMatch[1], body.token) });
    }

    const reactionMatch = path.match(/^\/contributions\/([^/]+)\/reactions$/);
    if (reactionMatch && method === 'POST') {
      const body = parseBody(event);
      return json(200, { contribution: await reactToContribution(reactionMatch[1], body.kind, await visitorFingerprint(event)) });
    }

    const reportMatch = path.match(/^\/contributions\/([^/]+)\/reports$/);
    if (reportMatch && method === 'POST') {
      const body = parseBody(event);
      return json(202, await reportContribution(reportMatch[1], body.reason, body.detail, await visitorFingerprint(event)));
    }

    if (method === 'GET' && path === '/statistics') return json(200, await getStatistics());
    if (method === 'POST' && path === '/statistics/visits') {
      return json(200, await visit(await visitorFingerprint(event)));
    }

    if (path === '/admin/reports' || path.startsWith('/admin/contributions/')) {
      const admin = requireAdmin(event as Parameters<typeof requireAdmin>[0]);
      if (method === 'GET' && path === '/admin/reports') {
        log('info', 'admin_reports', { requestId, admin });
        return json(200, await listReports());
      }
      const decisionMatch = path.match(/^\/admin\/contributions\/([^/]+)\/decision$/);
      if (method === 'POST' && decisionMatch) {
        const body = parseBody(event);
        log('info', 'admin_decision', { requestId, admin, contributionId: decisionMatch[1], decision: body.decision });
        return json(200, { contribution: await moderateContribution(decisionMatch[1], body.decision) });
      }
    }

    throw new ApiError(404, 'not_found', 'That board route does not exist.');
  } catch (error) {
    return handleError(error, requestId);
  }
};
