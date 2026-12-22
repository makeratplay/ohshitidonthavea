# Oh shit, I don't have a…

A public corkboard for the moment you realize the job is missing the thing you needed. Visitors pin a short note, react, and report anything that does not belong. Moderators sign in separately.

The live site is planned for [https://ohshitidonthavea.com](https://ohshitidonthavea.com). Production AWS resources are not created until the visual design has been reviewed. Local development uses sample notes in the browser.

## Layout

- `webapp/` — React, TypeScript, and Vite
- `backend/` — AWS CDK, Lambda handlers, and tests
- `shared/` — request, note, validation, and moderation rules
- `scripts/` — account check and contribution seed
- `docs/` — requirements, architecture, and deployment

## Run locally

Node.js 20 or newer.

```bash
npm install
npm --prefix webapp install
npm --prefix backend install
npm run dev
```

Open `http://127.0.0.1:5173`. The sample board is stored in the browser. The moderator desk is at `/admin`.

## Checks

```bash
npm run lint
npm test
npm run build
npm --prefix backend run build
npm run synth
```

`npm run synth`, `npm run diff`, and `npm run deploy` use the `makeratplay` AWS profile. Deploy and seed refuse to run until `secrets/.env` records the account and region from `aws sts get-caller-identity --profile makeratplay`.

See `docs/ARCHITECTURE.md` for the site architecture, and `docs/DEPLOYMENT.md` for Amplify and GitHub OIDC.
