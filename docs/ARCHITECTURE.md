# Architecture

## Account checks completed on this machine

These commands were run with the `makeratplay` profile. The default profile was not used.

```text
aws sts get-caller-identity --profile makeratplay
Account: 559438323246
Arn:     arn:aws:iam::559438323246:root

aws configure get region --profile makeratplay
(empty — the profile has no region)
```

Existing account state:

- CDK bootstrap stack `CDKToolkit` is `CREATE_COMPLETE` in `us-east-1`, bootstrap version 34. Do not bootstrap again.
- Amplify Hosting in this account is in `us-east-1`.
- Route 53 hosted zone `ohshitidonthavea.com` exists and currently has only NS and SOA records.
- `aws iam list-open-id-connect-providers --profile makeratplay` returned no providers. There is no GitHub OIDC provider to reuse.

Because the profile region is unset, local CDK commands pass `--profile makeratplay --region us-east-1`. That matches Amplify and the existing bootstrap. Creating a GitHub OIDC provider is shared account infrastructure and waits for explicit approval. The project deploy role is created only when `githubOidcProviderArn` is passed.

No AWS resource for this project was created or changed.

## This project

```text
Browser (Amplify Hosting)
  -> HTTP API
    -> Lambda: contributions, reactions, reports, statistics, admin
      -> DynamoDB table ohshitidonthavea-board
      -> Secrets Manager salt for visitor fingerprints
Moderator browser
  -> Cognito user pool
  -> admin routes behind a JWT authorizer
```

IoT Core and AppSync are omitted. This site does not control devices or push live events.

The production stack name is `ohshitidonthavea-production`. Resources are prefixed with `ohshitidonthavea` and tagged Project=`ohshitidonthavea`, Owner=`makeratplay`, Environment=`production`.

The monorepo contains `webapp/`, `backend/`, `shared/`, `scripts/`, and `docs/`. The web app uses Vite 5, React 18, TypeScript 5.7, and plain CSS. The backend uses AWS CDK v2, `NodejsFunction` constructs, esbuild minify, HTTP API, and a DynamoDB pay-per-request table with `pk`/`sk`, deletion protection, and `RemovalPolicy.RETAIN`. Lambda handlers use the AWS SDK for JavaScript v3 and the DynamoDB Document Client. Environment values are read from `secrets/.env`. Amplify Hosting uses the root `amplify.yml`, application root `webapp`, `npm ci`, artifact directory `dist`, and a `node_modules` cache.

Public routes do not require an account. Moderator routes use Cognito. Local CDK uses the `makeratplay` profile. GitHub Actions deploys with OIDC. Shared request and note shapes live in `shared/`.

### Data

One DynamoDB table holds the board, with indexes the public board needs:

| Item | Key | Purpose |
| --- | --- | --- |
| Contribution | `CONTRIB#id` / `META` | The note |
| Duplicate guard | `DEDUPE#normalized` / `PHRASE` | Conditional put |
| Reaction | `CONTRIB#id` / `REACT#fingerprint#kind` | One reaction per kind |
| Report | `CONTRIB#id` / `REPORT#fingerprint` | One report per browser |
| Rate limit | `RATE#fingerprint#action#hour` / `COUNT` | Hourly caps, TTL |
| Visit | `VISIT#fingerprint#day` / `DAY` | One count per day, TTL |
| Statistics | `STATS` / `GLOBAL` | Visit and published counts |

`NewIndex` lists published notes by time and open reports. `TopIndex` lists published notes by reaction score. Writes that must stay consistent use conditional puts and transactions.

### Local and live APIs

The web app calls one client module. `VITE_API_MODE=mock` uses sample notes in the browser. `VITE_API_MODE=aws` calls the HTTP API and Cognito. After a backend deploy, Amplify environment variables are set from the stack outputs `ApiUrl`, `AwsRegion`, `UserPoolId`, and `UserPoolClientId`.

## Runtime note

Lambda functions use `NODEJS_20_X`. CDK may warn that `nodejs20.x` is deprecated. The runtime stays on 20 until the first deploy review. That deprecation is the reason to revisit the runtime before creation is disabled.
