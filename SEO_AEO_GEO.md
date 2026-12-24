# SEO / AEO / GEO

Discoverability is architectural here. VelaBuilt sells this work, so the site
has to be the first proof that we can do it.

## The principle

Every page answers, in plain HTML, without needing the animation:

1. Who is VelaBuilt?
2. What does VelaBuilt build?
3. Who is each service for?
4. What problem does it solve?
5. What happens during the engagement?
6. What does VelaBuilt not claim?

If a page cannot answer those with the canvas removed, it is not finished.
`scripts/qa.mjs behaviour` checks the home page and the form without scripts.

## What is implemented

**Metadata** — every route builds its own through `pageMetadata()` in
`lib/seo.ts`, so canonical URLs, OpenGraph and Twitter cards cannot drift apart
or be forgotten. Titles, descriptions and canonicals are derived from the same
content that renders on the page.

**Structured data** — `lib/schema.ts`. One `@graph` per page, one consistent
`Organization` `@id` across the site so the entity resolves to a single subject
rather than several near-duplicates.

| Type | Where | Note |
| --- | --- | --- |
| `Organization` | Every page | One `@id`, one description, one set of `sameAs` |
| `WebSite` | Every page | Publisher points at the Organization |
| `WebPage` | Home and Ember & Grain | `about` the Organization, `isPartOf` the WebSite |
| `Service` | Each service page and the Harare page | Description matches the visible summary |
| `BreadcrumbList` | Every page below root except Ember & Grain | |
| `FAQPage` | Home + service pages | **Only** for FAQs rendered visibly on that page |
| `ItemList` | `/work` | The two client projects only |
| `CreativeWork` | Each case study | Creator is the Organization |
| `AboutPage` | `/about` | |

**Deliberately absent**: `AggregateRating`, `Review`, awards, counts, and any
schema describing content a visitor cannot see. Schema that describes navigation
or claims the page does not make is a lie told to a crawler.

**Crawl surface** — `sitemap.ts` generates from the same content the pages are
built from, so a new service page cannot ship without appearing in it.
`robots.ts` allows everything except `/api/`, which is POST-only and has nothing
to index. AI crawlers are explicitly **not** blocked: VelaBuilt's discoverability
offer rests on being readable by answer engines, and blocking them would be
incoherent.

**Answer-first content** — the first sentence of every FAQ answer stands alone
as the answer. Service pages state who it is for, what happens, what it does and
when not to buy it as separate, labelled sections.

**Internal linking** — `/what-we-do` links all five services, each home page
scene links to its service, `/work` links to the case studies, and the footer
carries every service on every page.

**`/llms.txt`** — a machine-readable convenience file only, generated at build
time from `src/content/` (`src/app/llms.txt/route.ts`), so it cannot drift from
the pages. It is not a substitute for semantic HTML and duplicates nothing that
is not already in the markup. It also states, in plain language, what
VelaBuilt does not claim.

## Performance as a ranking input

- Every page is statically generated except `/start`, which reads its address
  parameters.
- The first paint is server-rendered text and an SVG of the name. WebGL starts
  afterwards and draws over the same place.
- Fonts are self-hosted by `next/font` at build time — no runtime request to a
  font CDN, no swap-in shift.
- No photographs are loaded on the critical path of the home page.
- The canvas replaces only the drawing behind it, so no text moves.

## Entity consistency

The same sentences describe VelaBuilt everywhere — meta description, schema
`description`, `/about`, `/llms.txt` and the footer all pull from
`content/site.ts`. Changing the description in one place changes it everywhere,
which is the point: an entity described three slightly different ways is three
weakly-attested entities rather than one well-attested one.

## Before going live

- [ ] Set `NEXT_PUBLIC_SITE_URL` to the production origin. Canonicals, sitemap,
      robots and OG URLs all derive from it.
- [ ] Confirm `sameAs` in `content/site.ts` lists every real VelaBuilt profile.
- [ ] Submit the sitemap in Search Console; confirm the five service pages are
      indexed.
- [ ] Test the OG card in a social debugger.
- [ ] Re-run `node scripts/qa.mjs` against the deployed origin.

## Planned pages

The architecture supports these without change — add content, add a page file:
`/crm-automation`, `/booking-systems`,
`/industries/[vertical]`, and articles once real ones exist (`Article` schema is
deliberately unused until then).
