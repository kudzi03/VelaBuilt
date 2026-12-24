# Security

This is a public marketing site with two routes that accept input: the inquiry
form, and a counter for visits. The design goal is that the blast radius of both
stays small and obvious.

## Secrets

**No credential is ever exposed to the browser.** Client code can read two
variables, `NEXT_PUBLIC_SITE_URL` and `NEXT_PUBLIC_ANALYTICS`, both public by
definition.

`lib/env.ts` validates the server environment with Zod. **Never import it from a
client component**; nothing in the build enforces that. It fails loudly at the
boundary rather than running half-configured.

Locally and on preview deployments the site runs with no credentials set: the
enquiry endpoint falls back to the logging adapter. **In a Vercel production
deployment the logging adapter refuses to run**, because it keeps nothing a
person could reply to; with no delivery configured, a visitor gets the `502`
email fallback rather than a confirmation for an enquiry that reached nobody.
Adding a credential activates its integration and nothing else.

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | At domain cutover | Canonical origin. Public. See DOMAIN-SETUP.md |
| `CANONICAL_HOST_REDIRECT` | No | `1` to 301 the old Vercel host to the canonical origin |
| `CANONICAL_REDIRECT_FROM` | No | Comma-separated hosts to redirect (default `vela-built.vercel.app`) |
| `ENQUIRY_ADAPTER` | No | `email`, `webhook` or `log`. Unset: `email` if `SMTP_HOST` is set, else `log` |
| `ENQUIRY_SHEET_URL` | **Yes, in production** | Durable capture: the Google Apps Script address that adds a row to the private sheet. See integrations/google-sheets/README.md |
| `ENQUIRY_SHEET_SECRET` | With the sheet | Shared secret the script checks, min 24 chars |
| `BLOB_READ_WRITE_TOKEN` | Only if no sheet is set | Durable capture in a private Vercel Blob store instead. Injected automatically when one is connected to the project |
| `SMTP_HOST` / `SMTP_PORT` | For email | SMTP submission server; port defaults to 465 (TLS), 587 requires STARTTLS |
| `SMTP_USER` / `SMTP_PASS` | For email | Mailbox login. For Google Workspace, an app password — never the account password |
| `ENQUIRY_FROM_EMAIL` | No | Envelope sender; defaults to `SMTP_USER` |
| `ENQUIRY_NOTIFY_EMAIL` | No | Where enquiries are sent; defaults to `jace@velabuilt.com` |
| `ENQUIRY_WEBHOOK_URL` | With `webhook` | Server-to-server inbound endpoint |
| `ENQUIRY_WEBHOOK_SECRET` | No | HMAC-SHA256 signing key, min 24 chars |

The three analytics variables are described in ANALYTICS.md.

Never place a CRM key, Airtable PAT, n8n credential, model-provider key, email
or calendar credential, or a Supabase service-role key anywhere a
`NEXT_PUBLIC_` prefix could reach.

## How a submission is captured

Capture and notification are separate, and only capture decides what the
visitor is told:

1. **Validate** against the shared zod schema, server-side.
2. **Screen** for bots (honeypot and elapsed-time) and rate-limit by client key.
3. **Persist** the whole inquiry: a row in the private Google Sheet when
   `ENQUIRY_SHEET_URL` is set, otherwise a private Vercel Blob object at
   `enquiries/<year>/<month>/<timestamp>__<reference>.json`. If it is neither
   stored nor emailed, the visitor sees the failure state with their answers intact.
4. **Notify** by email. A mail server having a bad day produces a loud log line
   and a stored record that can be replayed — never a visible failure for an
   inquiry that is already safe.

The store is **private**: an inquiry holds a name, an email address and
whatever the person chose to write, and a public object URL is readable by
anyone who obtains it.

This ordering is why the endpoint used to fail in production. Delivery *was*
capture: with no SMTP credentials configured, the adapter refused to run and
the inquiry died with it, unstored and unrecoverable.

## The enquiry endpoint

`POST /api/track` counts visits: same origin only, 4 KB at most, 120 a minute per
client, and only events and parameters on a fixed list. The rest of this section
is about `POST /api/enquiry`. It takes two content
types against one schema: JSON from the enhanced form, and
`application/x-www-form-urlencoded` from the same form posted natively when
JavaScript is unavailable. A native post that succeeds is answered with a `303`
to `/start?sent=<reference>`; one that fails gets a self-contained page offering
the enquiry as a pre-filled email, so nothing typed is lost. Checks run
cheapest first:

1. **Method and content type** — anything but `POST` with JSON or a form
   encoding is rejected (`405` / `415`) before parsing.
2. **Body size** — capped at 16 KB, checked against both the declared
   `Content-Length` and the actual body.
3. **Same origin (native form posts only)** — a form post is a simple request
   any site can make, so one marked `Sec-Fetch-Site: cross-site` or carrying a
   foreign `Origin` is refused (`403`). JSON needs a CORS preflight this route
   never grants.
4. **Rate limit** — 5 submissions per 10 minutes per client key.
5. **Schema validation** — Zod, `.strict()`. Unknown keys are rejected, not
   stripped. Strings have control characters removed and lengths clamped.
   Answers are validated *against the flow the chosen focus actually produces*,
   so an answer belonging to a different branch is refused.
6. **Bot screening** — a honeypot field and a minimum completion time. A filled
   honeypot returns a normal-looking `202`, delivers nothing and logs a warning
   with the reference. A form sent in under 3 seconds gets a `425` asking the
   sender to send it again, because that could be a person using autofill, and
   nobody is told "received" when it wasn't. The time counts from page load, or
   without JavaScript from the server render (`t`); a missing or malformed `t`
   is treated as unknown, never as a bot.
7. **Delivery** — through an adapter, time-boxed at 8 seconds. A hanging
   integration is an outage.

Verified behaviour (re-runnable with curl against a local build):

| Input | Response |
| --- | --- |
| Valid submission | `201` with a reference |
| Invalid email | `422` with a field-level message |
| Answer from another branch | `422`, refused |
| Unknown key (`isAdmin`) | `422`, refused |
| Message over 2000 chars | `422`, refused |
| Honeypot filled | `202`, nothing delivered, warning logged |
| Submitted in under 3s | `425`, asked to send again |
| 6th request in 10 minutes | `429` with `Retry-After` |
| `GET` | `405` |
| `text/plain` | `415` |

### Logging

Enquiry contents are **never** logged. The log line carries the reference, the
focus, the number of answers, whether optional fields were present, and a
timestamp — no name, no email, no message. Confirmed by grepping server logs for
a submitted address after testing.

Delivery failures log the reference and the error message only, and return a
`502` telling the visitor to email directly so the enquiry is not silently lost.

## Isolation from existing VelaBuilt systems

This inbound path is **deliberately separate**. It does not read from, write to,
or call:

- the VelaBuilt Acquisition OS,
- the existing W1–W5 outbound workflows,
- any existing production automation.

Four files know an outside system exists: `lib/enquiry/sheet.ts` and `store.ts`
(where an inquiry is kept), `lib/enquiry/adapter.ts` (who is told about it) and
`app/api/track/route.ts` (visit counting). Where future integrations connect is
documented in that file's header:

- **CRM** — implement `deliver()` to create Contact + Opportunity.
- **Airtable** — POST to a *dedicated inbound base*, with a PAT scoped to that
  base only, held server-side.
- **n8n** — POST to a **new** inbound webhook workflow (`W-IN-01`), never an
  existing outbound one.
- **Email** — implemented: plain-text SMTP send to `ENQUIRY_NOTIFY_EMAIL`
  through the studio's own mailbox provider, Reply-To set to the visitor.
- **Calendar** — return a `bookingUrl` from the delivery result.

Rules for any adapter added: server-side only; never log personal fields; throw
rather than swallow a failure; time-box every outbound request.

Webhook deliveries are signed with HMAC-SHA256 over the exact bytes sent
(`x-velabuilt-signature`, plus `x-velabuilt-timestamp`), so the receiver can
reject anything not sent by this site.

## Headers

Set on every response in `next.config.ts`:

`Content-Security-Policy`, `Strict-Transport-Security` (2 years,
includeSubDomains, preload), `X-Content-Type-Options: nosniff`,
`X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`,
`Permissions-Policy` (camera, microphone, geolocation and eleven others denied),
`Cross-Origin-Opener-Policy: same-origin`,
`Cross-Origin-Resource-Policy: same-origin`. `X-Powered-By` is removed.

### The CSP compromise, stated plainly

`script-src` includes `'unsafe-inline'`. This is a real weakening and it is
deliberate.

The App Router's inline bootstrap and streaming payload require it on
statically rendered pages. The alternative — a nonce-based policy with
`'strict-dynamic'` — requires middleware to inject a per-request nonce, which
forces **every page to render dynamically** and gives up static generation, the
CDN cache and the LCP budget that the performance targets depend on.

What limits the practical risk:

- The site renders **no user-generated content**. Nothing a visitor supplies is
  echoed back into any page — the enquiry confirmation shows a server-generated
  reference and the email address the visitor typed, both React-escaped. A name
  typed on the home page is drawn as shapes or as React-escaped text, in that
  browser only.
- All JSON-LD is generated server-side from typed content, never from input.
- `object-src 'none'`, `base-uri 'self'`, `form-action 'self'` and
  `frame-ancestors 'none'` close the usual escalation routes.
- `connect-src` allows only this origin.
- There are no third-party scripts, tags or embeds. Analytics is first-party:
  the page beacons to `/api/track`, which forwards to GA4 server-side.

**Upgrade path**, if a stricter policy is later worth the cost: add a middleware
that generates a nonce per request, sets
`script-src 'self' 'nonce-<n>' 'strict-dynamic'`, and passes it via the `x-nonce`
request header for Next to apply to its own scripts. Remove the `script-src`
line from `next.config.ts` at the same time so two policies do not intersect.
Expect every page to become dynamic; measure LCP before and after.

## Data

The site sets **no cookies**, writes nothing to browser storage and loads **no
third-party scripts**. Usage analytics is first-party: pages send allowlisted,
non-personal events to `/api/track`, which forwards them to Google Analytics 4
through the Measurement Protocol (see `src/lib/analytics.ts`, `ANALYTICS.md`).
The visitor's address is never forwarded. There is no advertising pixel and no
embed. `/privacy` and `/cookies` describe
exactly this and are written against the implementation — if either changes,
both change in the same commit.

The rate limiter keeps a short-lived, in-memory record of requesting addresses.
It is not persisted, not linked to enquiries, and does not survive a restart.
Client identity for rate limiting comes from proxy headers, which are spoofable;
it is a throttle, never an authorisation decision.

## Known limits

- **The rate limiter is per-process.** It does not survive a restart and does
  not coordinate across instances. Before running more than one instance, swap
  the two functions in `lib/rate-limit.ts` for a shared store (Upstash Redis,
  Vercel KV, a Durable Object). Call sites do not change.
- **No CAPTCHA.** The honeypot and timing trap stop commodity spam. If a
  determined flood arrives, add Turnstile or hCaptcha at the endpoint — the
  screening function is already separate from schema validation for this reason.
- **`'unsafe-inline'` on `script-src`**, as above.

## If a client portal is ever added

Treat it as a **separate security boundary**: its own route group, its own
session handling, its own CSP, and no shared server code with the marketing
site beyond pure utilities. Authenticated pages must never be statically
generated. Nothing in this codebase currently establishes a session, and that
property is worth keeping deliberately.

## Enquiries in Google Sheets

- Enquiries are appended to the studio's own Google Sheet by an Apps Script
  web app (`integrations/google-sheets/`). The site holds only the web-app
  URL and a shared secret (`ENQUIRY_SHEET_SECRET`); no Google credentials.
- A row counts only when the script answers `{ "ok": true }`. A wrong secret,
  an error page or a timeout makes the route report failure to the visitor.
- Visitor text that Sheets would evaluate as a formula is stored as text.

## Maintenance

```bash
npm audit --omit=dev     # dependency advisories
npm run check            # types, lint, build
node scripts/qa.mjs      # every page, six sizes, fallbacks (needs a running build)
```
