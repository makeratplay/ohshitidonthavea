import type { APIGatewayProxyHandlerV2 } from 'aws-lambda';
import type { BoardSort, CreateContributionRequest } from '../../../../shared/types';
import { assertSameSiteWrite, clientIp, handleError, header, parseBody } from '../../middleware/http';
import { createContribution, listContributions } from '../../services/contribution-service';
import { fingerprintFor, fingerprintSalt } from '../../utils/fingerprint';
import { json } from '../../utils/errors';
import { ApiError } from '../../utils/errors';

export const handler: APIGatewayProxyHandlerV2 = async (event) => {
  const requestId = event.requestContext.requestId;
  try {
    assertSameSiteWrite(event);
    const method = event.requestContext.http.method;
    if (method === 'GET') {
      const sort = event.queryStringParameters?.sort === 'top' ? 'top' : 'new';
      const cursor = event.queryStringParameters?.cursor;
      return json(200, await listContributions(sort as BoardSort, cursor));
    }
    if (method === 'POST') {
      const salt = await fingerprintSalt();
      const fingerprint = fingerprintFor(clientIp(event), header(event, 'user-agent') || '', salt);
      const body = parseBody(event) as unknown as CreateContributionRequest;
      return json(201, { contribution: await createContribution(body, fingerprint) });
    }
    throw new ApiError(405, 'method_not_allowed', 'Use GET or POST.');
  } catch (error) {
    return handleError(error, requestId);
  }
};
