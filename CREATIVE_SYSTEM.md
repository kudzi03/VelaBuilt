# Creative system

## The idea

**Your name here.** Every visitor cares about one name more than ours. They type
it, it is built in front of them the size of a town, and the page walks it
through a working day. Each thing we sell happens *to that name*: people walk to
it, read it, ring it, chase it, tidy it up, close it for the night.

VelaBuilt appears once, as the last name on the page.

## The light

- The page runs from sunrise to midnight. Each section owns a time, and the time
  decides its colour and where every shadow falls (`src/day/light.ts`).
- Shadows fall toward the reader, to the right in the morning and to the left in
  the evening. The letters, the buttons and the pictures share one sun.
- Colours are flat. No gradients, glass, blur, glow by day, or texture. After
  dark the letters are lit from behind, because signs are.
- Every hour's colours were chosen together and are tested for contrast
  (`tests/blocks.test.ts`).

## One rule for the interface

- If you can press it, it **stands up** (`.slab`, height `--z`, real shadow).
- If you type into it, it is **sunk** (`.well`).
- If it is flat, it is information.

Pressing something pushes it down. Nothing else on the page moves to say hello:
no fade-ups, no parallax, no cursor tricks, no scroll capture.

## Letters

The big letters are not a font. They are an alphabet drawn for this site
(`src/blocks/alphabet.ts`) where each letter is a function of its own width, so
any name fills its line and the strokes stay the same weight.

Everything else is Archivo: 600 for headings, 400 to read, never under 14px.
Sentence case. No small capitals, no numbered labels, no dots or arrows as
decoration.

## People

You see people from above, so you know them by their shadows: a ladder, a bag, a
child, a dog, an umbrella. They only appear where a person would be. In the opening they walk by themselves,
so there is a button to stop them.

## Words

- Say what happens, to whom, in words a customer would use on the phone.
- Labels are literal: "Our work", "Start a project". The idea never becomes a label.
- Never invent a review, a number, a client or a promise about Google.
- An invented business always says so, next to it.
- US spelling, curly apostrophes, no dashes as commas.
- The site speaks as "we". It does not name or picture anyone who works here.

## Things that belong to somebody else

Client work keeps the client's look, inside our frame. Ember & Grain is a
restaurant we made up, so it has its own colours (the dusk in its windows, the
fire, the walnut) and its own buttons. Only the header is ours.
