# Architecture

Next.js 16 (App Router), React 19, TypeScript, plain CSS and CSS Modules, raw
WebGL2. No UI kit, no animation library, no 3D library.

```
src/content/      what the site says: services, work, questions, the form's options
src/blocks/       the letters: alphabet, renderer, people, one shared clock
src/day/          light, the visitor's name, and the React pieces that use them
src/scenes/       the home page, one file per scene
src/components/   header, footer, form, page layouts, the restaurant demo
src/app/          routes, metadata, the contact and counting endpoints
src/lib/          SEO, schema, analytics, inquiry delivery
```

Content knows nothing about presentation. Pages, navigation, sitemap, structured
data and `/llms.txt` all read `src/content/`, so they cannot disagree.

## How the letters are drawn

`src/blocks/renderer.ts`. One WebGL2 context for the whole site draws into
whichever canvases are on screen.

1. **Build.** The name's outlines become a height map: how tall is each point.
2. **Shade.** A few doubling passes work out what the sun can't reach.
3. **Draw.** Each pixel marches along the view ray and finds roof, wall or ground.

It is a drawing of heights, not a scene of meshes, so the cost depends on pixels
and not on how long the name is. `StageController` sleeps when a canvas is off
screen, draws only when something changed, and lowers its resolution when frames
run long.

**Before it, and instead of it:** `Painted` renders the same name on the server
as SVG with flat shadows. That is what paints first, and what stays if there is
no WebGL2 or no JavaScript.

## Where a name lives

`src/day/store.ts` holds the typed name, the trade, which scenes were tried and
which lines were ticked. Memory only: closing the tab forgets it. The contact
form reads it as a starting point and the visitor can change every word.

## Routes

| Route | |
| --- | --- |
| `/` | The day |
| `/what-we-do` | The five services |
| `/website-conversion-systems` | Websites |
| `/website-engine-optimization` | Getting found |
| `/ai-systems` | Answering calls and messages |
| `/lead-follow-up-systems` | Following up |
| `/business-systems` | Keeping track |
| `/work`, `/work/*` | Two client sites, one invented restaurant, one film |
| `/demo/ember-and-grain` | The restaurant |
| `/about`, `/approach`, `/start`, `/privacy`, `/cookies` | |
| `/hardest-working-seo-expert-in-harare` | A page written for one search |
| `/api/enquiry`, `/api/track` | POST only |

The service addresses are older than their names. They were kept because they are
indexed. `/system-lab` redirects to `/what-we-do`.

`/start` must not get a `loading.tsx`: streaming it would break the form for
people without scripts.

## Adding a service

Add it to `src/content/services.ts`, then add `src/app/<slug>/page.tsx` that
renders `ServicePage`. Navigation, sitemap, schema and `/llms.txt` follow.
