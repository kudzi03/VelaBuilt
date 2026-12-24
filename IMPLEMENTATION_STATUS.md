# Where this stands

Branch `reinvention/your-name-here`, from `bdda700`. The live site has not been
touched: velabuilt.com is deployed from `claude/velabuilt-cinematic-site-69azha`,
and nothing here has been merged into it.

## What was built

The whole public site, from an empty page: home, five services, what we do, our
work, two case studies, about, how we work, start a project, the Ember & Grain
restaurant, SEO in Harare, privacy, cookies, not found, the page
for a crash, the page for a form that fails without JavaScript, the social card, `/llms.txt`, the sitemap and structured data.

Kept from before: the contact endpoint and its delivery, cookie-free analytics,
security headers, addresses and redirects, the monogram, the client screenshots,
the film and the restaurant footage.

Removed on this branch, and still in git history: the voice guide, the earlier
3D object, the home page film sequence and their documents.

## What was checked

Checked on 2026-12-24 against the production build, in Chrome, on one Windows
laptop. `node scripts/qa.mjs` repeats all of it.

- **Every page at six sizes** (small phone, iPhone, Android, tablet, laptop,
  wide): no accessibility rule broken (axe-core), nothing wider than the screen,
  no console errors.
- **Behavior**: typing a name, including in Arabic and before the scripts have
  arrived, every demonstration, the menu, keyboard only, the form including its
  failures, old addresses, no JavaScript, no WebGL, reduced motion.
- **Looked at by eye**: each scene on phone and laptop, tablet widths, a short
  laptop window, and Windows high contrast.
- **Unit tests**: 17 of 17 pass. Lint and type checks pass.

| First visit, empty cache | Main content | Layout shift | Downloaded |
| --- | --- | --- | --- |
| Home, laptop | 1.0 s | 0 | 317 KB |
| Home, slowed phone (half speed, 1.6 Mbps) | 2.1 s | 0 | 305 KB |
| Start a project, slowed phone | 0.7 s | 0 | 268 KB |

These come from a small, slow computer that was running the server as well, so
expect some variation. Building the letters keeps the home page busy for about
0.4 s on that laptop and 0.6 s on the slowed phone, after the words are readable.

**Not checked:** a real iPhone or Android phone, Safari, Firefox, and a person
using a screen reader.

## What is needed to go live

1. **Approval to deploy.** Merge this branch into
   `claude/velabuilt-cinematic-site-69azha`. Vercel deploys that branch to
   velabuilt.com. To go back, promote the previous deployment in Vercel.
2. **One real message.** Send the form once on velabuilt.com and check that it
   reaches the sheet. Nothing about delivery changed, but nothing on a branch can
   prove the live sheet.
3. **`ELEVENLABS_AGENT_ID`** is no longer read by anything. It can be removed from
   Vercel whenever convenient.

No other setting, DNS record or credential needs to change.

## Previews share the live inquiry sheet

`ENQUIRY_SHEET_URL` and `ENQUIRY_SHEET_SECRET` are set for Preview as well as
Production, so **a form sent from a preview address lands in the real sheet**. To
stop that, untick Preview on both in Vercel. This was not changed, because it is a
live setting.

## Missing facts

The site leaves these out until somebody supplies them:

- a phone or WhatsApp number
- a booking link
- a business address or service area
- any price guidance
- whether VelaBuilt runs paid ads
- results from either client that they agree to publish

## Limits

- The letters are drawn with WebGL2. Without it, or before it is ready, the same
  name is painted as a flat picture with the same shadows.
- The sample calls, chats and quotes are written by hand. No AI model runs on
  this site.
