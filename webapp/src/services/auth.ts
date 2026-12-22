import { cognitoConfig } from './config';
import { setAdminToken } from './api';

export async function signInModerator(email: string, password: string): Promise<void> {
  const config = cognitoConfig();
  if (!config.userPoolId || !config.clientId) {
    throw new Error('Moderator sign-in is not configured yet.');
  }
  const { AuthenticationDetails, CognitoUser, CognitoUserPool } = await import('amazon-cognito-identity-js');
  const pool = new CognitoUserPool({ UserPoolId: config.userPoolId, ClientId: config.clientId });
  const user = new CognitoUser({ Username: email, Pool: pool });
  const details = new AuthenticationDetails({ Username: email, Password: password });
  await new Promise<void>((resolve, reject) => {
    user.authenticateUser(details, {
      onSuccess: (session) => {
        setAdminToken(session.getIdToken().getJwtToken());
        resolve();
      },
      onFailure: (error) => reject(error),
    });
  });
}

export function signOutModerator(): void {
  setAdminToken(null);
}
