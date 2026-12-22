# Requirements

This is the working product spec for ohshitidonthavea.com. The architecture request named the surfaces below. A separate original product brief was not included with that request, so these rules are the ones the current build implements. Visual copy and moderation thresholds are ready for review before any production AWS resource is created.

## Product

The site is a public corkboard. Each note finishes the sentence "Oh shit, I don't have a …" with the thing someone just realized is missing, plus an optional short story and an optional name.

## Community

- Anyone can read the board without an account.
- Anyone can pin a note, react, and report.
- Reactions are Same, Oof, and Ha. A browser can leave each reaction once per note.
- The same missing thing cannot be pinned twice. Phrases are compared after case and punctuation are ignored.
- A visit is counted once per browser per UTC day.
- The origin story explains the wall. The footer does not link to the moderator desk.

## Notes

- Phrase: 2 to 72 characters.
- Story: optional, up to 240 characters.
- Name: optional, up to 32 letters. Blank names publish as "Anonymous".
- Links, email addresses, and phone numbers are rejected.
- Ordinary shop language is allowed, including the word in the site name. Slurs, threats, and sexual content involving minors are rejected.
- A hidden honeypot field rejects automated posts.

## Moderation

- A visitor can report a note as spam, harassment, personal information, or something else.
- A browser can report a given note once.
- Three reports hide the note until a moderator decides.
- Moderators sign in with Amazon Cognito. Self-signup is off.
- A moderator can keep a note or take it down.
- When a note is pinned, the notify email includes a signed link to a page that can take that note down. Opening the link does not remove the note until Take it down is clicked.

## Visual

- The page reads as a workshop bulletin board: painted wall, yellow caution sign, cork surface, and varied paper notes.
- The unfinished sentence is the compact industrial header, with a featured contribution in the blank.
- Desktop shows four or five note columns. Narrow screens use two columns or one, and drop the tilt.
- Empty, loading, and error states are written in the same voice as the rest of the page.
- Local development uses sample notes and says so on the page.

## Security

- Public writes are rate limited.
- Visitor identity for duplicates, reactions, reports, and rate limits is an HMAC of IP and user agent. The salt lives in Secrets Manager. Raw IP addresses are not stored.
- State-changing requests from the Amplify site or the custom domain are allowed. Other cross-site writes are refused. A missing `Sec-Fetch-Site` header is allowed.
- Admin routes require a Cognito JWT.
- Production DynamoDB tables use deletion protection and a retain policy.

## Acceptance for this slice

- The board, form, reactions, reports, visitor counter, origin story, and moderator desk work against the mock API.
- The web app builds and the frontend and backend tests pass.
- CDK synthesizes without deploying.
- No production AWS resource is created until the visual design has been reviewed.
