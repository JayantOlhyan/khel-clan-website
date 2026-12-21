# KhelClan · Frontend pilot

## Current boundaries

The active web client is in src/App.tsx and src/club. Older screens, stores and historical Firebase notes are retained as design references. They do not drive this build. Do not wire the older simulated payment or report handlers back in. There are no production credentials or Firebase dependencies in this preview. The existing mobile project was not migrated.

Use Node 24+, npm ci, npm run build and node --test tests/club.test.mjs. Run npx eslint src/App.tsx src/club tests for changed code. The sample schedule starts relative to the device's clock in Indian time. Reset it in Preferences after it expires. The sample login code cannot authenticate a user. Storage is per browser and origin. Avoid real user information. Two open tabs can overwrite each other's state.

## Review paths

1. Open /games?sport=Cricket, choose Box cricket, save, join and refresh. Verify that the lineup increases by one and My club shows the same game. Leave and check the count. /games/4 exercises a full roster.
2. Open /games/create, enter a future time, then add a sample request. Approve, record attendance, edit, post a notice and cancel. The cancelled match stays in Hosting and disappears from discovery. /g/2 should open a cricket game. Unknown IDs show an unavailable screen.
3. Open /signup and use the sample verification step. Save a nickname, sport and locality. Use /groups/create to try a local group. Messages and operations are session demos. Invitation text is copied only. Video preview does not upload files.
4. /report, /contact, /feedback and /corporate prepare drafts without delivery. /admin stays closed. /preview/operations is a disposable simulation using local records. Reset via /settings.
5. Preview indexing is blocked by a robots meta tag. Remove it only for approved public production pages. Generate canonical metadata, social cards, real HTTP 404s and a sitemap from published inventory. Keep private pages and preview deployments out of search results.

## Decisions needed from the operator

- Name the pilot area, sports and weekly sessions. For each game provide venue approval, a map pin, date, time, duration, capacity including host, skill level, equipment and fee. Assign a host and backup.
- Decide whether a host must approve new players. Define cancellation deadlines, rain or venue cancellation, no-shows, waitlist expiry and dispute handling. Decide whether minors are allowed and who handles safeguarding.
- Choose login providers and a support inbox. Assign a named safety responder and escalation cover. Only advertise response times that can be staffed.
- Decide who collects player fees, pays venues, issues refunds and reconciles settlements. Start with free games until the payment lifecycle passes staging. Record the expected peak players trying to join one match, sustained requests per second and monthly infrastructure budget.
- Use owner-controlled hosting, DNS, OAuth and email accounts. Use provider dashboards or a secret manager for credentials. No private keys in Vite variables, Git or chat.

## Proposed service boundary

Use a single modular TypeScript API and worker shared by web and mobile. Own the OpenAPI contract and generate typed clients. Run stateless containers behind a load balancer. Begin with managed PostgreSQL plus PostGIS, pooled connections and timestamped migrations. Keep uploaded assets in private object storage, with short-lived access after authorisation. Use a transactional outbox for notifications, retries and expiry handling. Introduce caching or additional queues only after measuring contention.

| Client action | Proposed interface | Acceptance rule |
| --- | --- | --- |
| Discover | GET /v1/games with cursor, area, sport, startsAfter, radius | Published and future only, deterministic order by time and ID |
| View | GET /v1/games/{id} | One source for /g and /games, safe public roster, explicit not found |
| Host | POST /v1/games and PATCH /v1/games/{id} | Authorised host, version check, date and capacity validated |
| Join | POST /v1/games/{id}/entries | Idempotency key and one active entry per game and player |
| Leave | DELETE /v1/games/{id}/entries/me | Release place once and offer it to the next eligible player |
| Manage | PATCH /v1/games/{id}/entries/{entryId} | Host scope, attendance history, auditable transitions |
| Report | POST /v1/reports | Durable case ID before success, restricted queue and escalation |
| Pay | POST /v1/orders and payment webhook | Server price in paise, verified provider events and reconciliation |
| Review | GET /v1/admin/reports and PATCH /v1/admin/reports/{id} | Staff role, audit trail and access checks on each operation |

Use users, sessions, roles, sports, venues, games, entries, groups, memberships, blocks, reports, orders, payments, refunds, outbox and audit_events as distinct records. Store UTC times and IANA zone identifiers. Derive counts from authoritative records. Discard local fixtures before connecting production. Replace the synchronous preview mutations with typed requests, pending states, field errors, retry controls and server reconciliation.

## Last-place invariant

In a short transaction lock the game row, check entry uniqueness, visibility, time, capacity and holds, then insert one confirmed free entry, expiring paid hold or waitlist entry. Record an outbox event and commit. Never hold a database lock while calling the payment gateway. Verify signed payment events, deduplicate by event ID, compare amount, currency and order, and reconcile late payments after hold expiry without exceeding capacity. Keep a refund queue for review.

## Release tests

- Send 100 concurrent requests for one remaining spot in staging. Require exactly one confirmation or hold, zero oversells and no duplicate entries on retries. Test cancellation, hold expiry and delayed or repeated payment notifications.
- Verify on two devices that host edits and player actions converge. Confirm a second host cannot change the first host's game. Test guest, player, host, moderator and revoked access.
- Test inbox receipt and case assignment with labelled staging records. Check error states during timeouts, duplicate submissions, offline use and expired sessions.
- Run keyboard, screen-reader and mobile browser checks, including small Android screens and iOS Safari. Check slow networks, deep links, sharing, loading errors and protected routes.
- Configure uptime and render checks, error logging without personal data, database backups and restore drills. Monitor booking errors, waitlist delays, webhook backlog, slow queries, failed deliveries and report response times. Run a rollback rehearsal before public launch.

References: [PostgreSQL locking](https://www.postgresql.org/docs/current/explicit-locking.html), [PostGIS distance queries](https://postgis.net/docs/ST_DWithin.html), [Razorpay webhook validation](https://razorpay.com/docs/webhooks/validate-test/).
