import type { APIGatewayProxyHandlerV2 } from 'aws-lambda';
import { assertSameSiteWrite, clientIp, handleError, header, parseBody } from '../../middleware/http';
import { reportContribution } from '../../services/report-service';
import { fingerprintFor, fingerprintSalt } from '../../utils/fingerprint';
import { ApiError, json } from '../../utils/errors';

export const handler: APIGatewayProxyHandlerV2 = async (event) => {
  const requestId = event.requestContext.requestId;
  try {
    assertSameSiteWrite(event);
    if (event.requestContext.http.method !== 'POST') throw new ApiError(405, 'method_not_allowed', 'Use POST.');
    const id = event.pathParameters?.id;
    if (!id) throw new ApiError(400, 'invalid_input', 'That note id is not valid.');
    const salt = await fingerprintSalt();
    const fingerprint = fingerprintFor(clientIp(event), header(event, 'user-agent') || '', salt);
    const body = parseBody(event);
    return json(202, await reportContribution(id, body.reason, body.detail, fingerprint));
  } catch (error) {
    return handleError(error, requestId);
  }
};
