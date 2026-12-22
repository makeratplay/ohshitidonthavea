# Deployment

Production infrastructure stays undeployed until the visual design has been reviewed.

## Local

```bash
npm install
npm --prefix webapp install
npm --prefix backend install
npm run dev
```

The web app listens on `http://127.0.0.1:5173` and uses the mock API unless `VITE_API_MODE=aws`.

## Before any AWS change

```bash
aws sts get-caller-identity --profile makeratplay
aws configure get region --profile makeratplay
```

The `makeratplay` profile currently has no region. Amplify and CDK bootstrap are in `us-east-1` on account `559438323246`. Copy `secrets/.env.example` to `secrets/.env` and keep those expected values unless a later account check shows otherwise. Every deploy and seed command uses the `makeratplay` profile and refuses to continue if the account or resolved region does not match.

Do not use the default profile. Do not bootstrap CDK if the account and region are already bootstrapped. Do not change shared infrastructure without approval.

## Backend

```bash
npm run synth
npm run diff
npm run deploy
```

These commands pass `--profile makeratplay --region us-east-1`.

The Maker at Play account currently has no GitHub OIDC provider. Creating one is shared infrastructure and needs explicit approval. After that provider exists, pass its ARN when the deploy role should be created:

```bash
npx cdk deploy --all --profile makeratplay --region us-east-1 -c githubOidcProviderArn=arn:aws:iam::559438323246:oidc-provider/token.actions.githubusercontent.com
```

Optional context: `budgetEmail` and `amplifyOrigin`.

Record the outputs `ApiUrl`, `AwsRegion`, `UserPoolId`, and `UserPoolClientId`.

Create the first moderator; self-signup is disabled:

```bash
aws cognito-idp admin-create-user --profile makeratplay --user-pool-id USER_POOL_ID --username moderator@example.com --user-attributes Name=email,Value=moderator@example.com Name=email_verified,Value=true
```

Seed the starter notes only after the account check:

```bash
npm run seed
```

## GitHub Actions

Set repository variables, not long-lived AWS keys:

- `AWS_ACCOUNT_ID`
- `AWS_REGION`
- `AWS_DEPLOY_ROLE_ARN`

`backend-ci.yml` lints, typechecks, tests, and synthesizes on pull requests and on backend changes. It does not deploy.

`backend-deploy.yml` runs on `main` when backend, shared, or script files change. It assumes the OIDC role, checks that the account matches `AWS_ACCOUNT_ID`, and runs `npx cdk deploy --all --require-approval never`.

Frontend-only changes do not start a backend deploy.

## Amplify Hosting

Connect `makeratplay/ohshitidonthavea`, branch `main`, application root `webapp`. The root `amplify.yml` installs with `npm ci`, builds the Vite app, caches `node_modules`, and rewrites client routes to `index.html`.

Set these Amplify environment variables from the stack outputs:

- `VITE_API_MODE=aws`
- `VITE_API_URL`
- `VITE_AWS_REGION`
- `VITE_COGNITO_USER_POOL_ID`
- `VITE_COGNITO_CLIENT_ID`

Add the custom domains `ohshitidonthavea.com` and `www.ohshitidonthavea.com`. Amplify issues the managed certificate after DNS is pointed at the app. The `www` host redirects to `https://ohshitidonthavea.com`.

If the Amplify default domain should call the API before the custom domain is live, redeploy with `-c amplifyOrigin=https://BRANCH.APPID.amplifyapp.com`.
