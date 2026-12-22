import type { APIGatewayProxyHandlerV2 } from 'aws-lambda';
import { assertSameSiteWrite, clientIp, handleError, header } from '../../middleware/http';
import { getStatistics, visit } from '../../services/statistics-service';
import { fingerprintFor, fingerprintSalt } from '../../utils/fingerprint';
import { ApiError, json } from '../../utils/errors';

export const handler: APIGatewayProxyHandlerV2 = async (event) => {
  const requestId = event.requestContext.requestId;
  try {
    assertSameSiteWrite(event);
    const method = event.requestContext.http.method;
    if (method === 'GET') return json(200, await getStatistics());
    if (method === 'POST') {
      const salt = await fingerprintSalt();
      const fingerprint = fingerprintFor(clientIp(event), header(event, 'user-agent') || '', salt);
      return json(200, await visit(fingerprint));
    }
    throw new ApiError(405, 'method_not_allowed', 'Use GET or POST.');
  } catch (error) {
    return handleError(error, requestId);
  }
};
