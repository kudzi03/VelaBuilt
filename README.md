# VelaBuilt

The VelaBuilt website. A visitor types their business name, and it stands up as
buildings, seen from above, in real sunlight. The page is one working day around
that name: found, visited, called, chased, sorted, closed.

## Run it

```bash
npm install
npm run dev          # http://localhost:3000
npm run check        # types, tests, lint, build
```

## Check it

```bash
npm run build && npx next start -p 3100
node scripts/qa.mjs phone        # every page at one size, with axe
node scripts/qa.mjs behaviour    # name, form, keyboard, no scripts, no 3D, less motion
node scripts/qa.mjs              # everything
```

Set `CHROME_PATH` to use a particular Chromium, `BASE` to test another address.

## The documents

| | |
| --- | --- |
| [CREATIVE_SYSTEM.md](CREATIVE_SYSTEM.md) | The idea, the light, the type, the voice |
| [ARCHITECTURE.md](ARCHITECTURE.md) | Where things live and how the letters are drawn |
| [IMPLEMENTATION_STATUS.md](IMPLEMENTATION_STATUS.md) | What is done, what was checked, what is needed to go live |
| [SEO_AEO_GEO.md](SEO_AEO_GEO.md) | Being found by people, search engines and assistants |
| [ANALYTICS.md](ANALYTICS.md) | Counting visits without cookies |
| [SECURITY.md](SECURITY.md) | Secrets, the contact endpoint, headers |
| [DOMAIN-SETUP.md](DOMAIN-SETUP.md) | velabuilt.com |

`SHOWCASE_REVIEW.md` is a dated record of an earlier release.

## One rule

Every word, link and control is plain HTML first. Without the canvas, without
scripts or with motion turned down, the site still says and does everything.

## Configuration

Copy `.env.example` to `.env.local`. The site runs with nothing set; each value
turns on one integration.
