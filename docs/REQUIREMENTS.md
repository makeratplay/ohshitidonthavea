# Requirements

This is the working product spec for ohshitidonthavea.com. The architecture request named the surfaces below. A separate original product brief was not included with that request, so these rules are the ones the current build implements. Visual copy and moderation thresholds are ready for review before any production AWS resource is created.

## Product

The site is a public corkboard. Each note finishes the sentence "Oh shit, I don't have a …" with the thing someone just realized is missing, plus an optional name and optional location. Existing notes may still include a short story.

## Community

- Anyone can read the board without an account.
- Anyone can pin a note, react, and report.
- Reactions are Same, Oof, and Ha. A browser can leave each reaction once per note.
- The same missing thing cannot be pinned twice. Phrases are compared after case and punctuation are ignored.
- A visit is counted once per browser per UTC day.
- The origin story explains the wall. The footer does not link to the moderator desk.

## Notes

- Phrase: 2 to 72 characters.
- The public pin form asks for the missing thing, an optional name, an optional location, and an optional note about how the visitor found the site. It does not ask for a story.
- Story: optional on existing notes, up to 240 characters.
- Name: optional, up to 32 letters. Blank names publish as "Anonymous".
- Location: optional, up to 48 characters. The form suggests a country, state, city, or similar. When present, it appears on the bulletin board card with the name.
- How they found the site: optional. Choices are Tony's Acme Supply Co videos, Maker At Play website/video, or Other with a short typed answer. The value is stored and included in the notify email. It is not shown on the bulletin board.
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

- The page reads as a steel workshop wall: deep blue-slate surround, brass enamel hero sign, pegboard surface, and varied paper notes.
- On open, desktop and mobile both center the hero sign that reads "Oh shit, I don't have a... .com". The hero also shows the pinned-note count and the visit count.
- The Why this website exists card sits directly under the hero. Notes sit around that pair as post-its on a board larger than the viewport. Visitors drag in any direction to see more of the wall, and zoom in or out.
- Why this website exists opens as a full-screen page and includes the unofficial fan-project disclaimer. Pinning a note also uses a full-screen page with the missing-thing field, an optional name, an optional location, and an optional discovery answer.
- The Maker at Play logo and a clickable makeratplay.com link appear on the disclaimer card and in the origin-story page. Those surfaces are dark so the logo’s white lettering stays readable. The logo uses the transparent PNG with no added background.
- Board controls include zoom, Reset, and Pin a note. Pin a note opens the full-screen form. Reset returns the view to the centered hero.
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
