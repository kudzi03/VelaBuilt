# Creative System

The rules that keep VelaBuilt.com, and anything made after it, looking like one
place. Direction: **engineered calm** (2026-12-19).

## The idea

VelaBuilt builds the path between a first search and a booked job: the
website, the forms, the replies, the follow-up and the record behind it. The
site should feel like that work: quiet, exact, nothing wasted. Confidence comes
from restraint and from real proof, not from effects.

Two elements carry the identity, and they tell one story:

- **The signal field** (`SignalField.tsx`) behind the homepage hero: thousands
  of faint enquiry paths drifting across the page and converging on one
  point, the route's "Booked" station. It draws itself in on arrival, then a
  few sparks keep travelling the paths into that station. Fixed seed, so it
  is the same picture on every visit.
- **The route**: a thin line with six stations (Search → Website → Enquiry →
  Reply → Follow-up → Booked) under the hero copy. A pulse travels along it
  and each station lights as it passes. Every service row repeats it as a
  small glyph showing which stations that service covers.

Nothing else on the site moves on its own.

## The test every element must pass

Each element must serve one of: **orientation, understanding, proof, desire,
action.** If it serves none, it is removed.

## Palette

Neutral black ground, ivory text, one champagne signal. The ground is
deliberately not warm: a brown-black made the whole page read as brown. Defined in `@theme` in
`src/app/globals.css`.

| Token | Value | Use |
| --- | --- | --- |
| `--color-void` | `#09090a` | The page ground |
| `--color-paper` | `#0c0c0d` | Sheets, the footer |
| `--color-graphite` / `-raised` | `#121214` / `#18181b` | Panels, raised surfaces |
| `--color-ivory` | `#f1ebdf` | Headings, primary text |
| `--color-ivory-dim` | `#cdc5b6` | Body copy |
| `--color-muted` | `#9a9284` | Secondary copy, labels |
| `--color-champagne` | `#d4b88a` | The signal: lit stations, kickers, link underlines, focus |

The closing contact band is the one light surface: ivory `#efe8da`, with
the tokens remapped locally in `Home.module.css` so components keep working.

Champagne is a signal, never a fill. If a composition looks gold rather than
black-and-ivory, there is too much of it.

**Never**: gradients as decoration, glowing blobs, glassmorphism, neon,
purple AI gradients, robots, brains, circuit-board clip art, stock photos.

## Type

- **Archivo**, variable. Display in sentence case at normal width, weight
  330–360, tight tracking (−0.02 to −0.045em). Body at 400.
- **Geist Mono**, only for engineered detail: route station names and
  sequence numbers. Sentence case, never below 12px.
- No all-caps labels. The wordmark and the System Lab instrument labels are
  the only uppercase on the site.

## Motion

- Ambient motion lives only in the hero: the signal field's sparks and the
  route pulse (14s clock; stations light on the same clock). Both stop under
  `prefers-reduced-motion` (the field still appears, complete; the final
  station is lit). On narrow screens the route is vertical with no pulse,
  and the field converges beside the copy instead of on the route.
- The field draws in 10ms slices per frame and never redraws; sparks sit on
  their own transparent canvas and pause off screen or in a hidden tab.
  Legibility scrims are CSS, composited by the GPU.
- Entrances: the shared `.reveal`, used sparingly.
- Motion that answers an action (dialog open, accordion, hover underline) is
  fine when it shows what changed.

**Never**: scroll-jacking, parallax for its own sake, bouncy easing, video
backgrounds.

## Copy

Outcome first, in the customer's words: more enquiries, faster replies, less
admin. Problems before terminology. A buyer should not need to know what a
webhook is to understand what we build.

**Never**: "revolutionise", "unlock", "game-changing", "cutting-edge",
"leverage the power of AI", fake urgency, empty luxury language.

**Never fabricate proof.** No invented testimonials, client logos, revenue
figures, results, case studies, rankings, prices or timelines. Delivered work
is labelled `Client work` and appears only with the client's permission.
Working examples and concepts are labelled for what they are.

## Assets that would materially improve quality

1. **The monogram as vector artwork**, rather than redrawn by hand.
2. **More published work**, each with its own case study page.
3. **Real photography of the studio or of delivered sites in use**, if ever
   available. Never stock.
