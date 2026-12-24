/**
 * WHAT VELABUILT DOES. One entry drives its page, its links, its structured
 * data, the sitemap and /llms.txt.
 *
 * Slugs are older than the wording and stay as they are: they are linked and
 * indexed already.
 */

import type { HourKey } from "@/day/light";
import type { Focus } from "./enquiry-flow";

export type ServiceSlug =
  | "website-conversion-systems"
  | "website-engine-optimization"
  | "ai-systems"
  | "lead-follow-up-systems"
  | "business-systems";

export interface Point {
  readonly name: string;
  readonly body: string;
}

export interface Service {
  readonly slug: ServiceSlug;
  readonly focus: Focus;
  /** The word that stands at the top of its page. */
  readonly sign: string;
  readonly hour: HourKey;
  readonly from: number;
  readonly to: number;
  /** On links. */
  readonly nav: string;
  /** Formal name, for search and structured data. */
  readonly name: string;
  readonly title: string;
  /** One or two sentences that stand alone. */
  readonly summary: string;
  readonly audience: string;
  readonly line: string;
  readonly intro: string;
  readonly familiar: readonly string[];
  readonly does: readonly Point[];
  readonly steps: readonly Point[];
  /** When this is the wrong thing to buy. */
  readonly unless: string;
  readonly cta: string;
}

export const services: readonly Service[] = [
  {
    slug: "website-conversion-systems",
    focus: "website",
    sign: "Clear",
    hour: "morning",
    from: 470,
    to: 620,
    nav: "Websites",
    name: "Websites",
    title: "Websites for service businesses",
    summary:
      "Websites that show what you do, where you do it and how good you are, with an easy way to get in touch. Written with you, built for phones first.",
    audience: "Service businesses whose website no longer matches the quality of their work.",
    line: "A website that answers what people were about to call and ask.",
    intro:
      "What do you do? Do you come out to me? Are you any good? How do I reach you? Most sites make people dig for those four answers. We put them first, and make the whole thing look like the business you actually are.",
    familiar: [
      "You send people to your Instagram because the website is embarrassing.",
      "People call to ask things the website should have told them.",
      "The photos are four years old, and so are the prices.",
      "It looks fine on your laptop. Nobody checked a phone.",
      "Whoever built it has stopped answering your emails.",
    ],
    does: [
      { name: "The words, first", body: "We write it with you, the way you’d say it to a customer across the counter. The design comes after, and fits around them." },
      { name: "A look that belongs to you", body: "Not a template with your logo dropped in. If you want people to remember you, we can build something they’ll play with, like this site." },
      { name: "Phones before laptops", body: "We design for a thumb and a weak signal, then make it work on a big screen too." },
      { name: "One obvious next step", body: "Call, book or ask for a price, whichever suits how you sell. It’s on every page." },
      { name: "Numbers in plain words", body: "How many people came, what they read and how many got in touch." },
    ],
    steps: [
      { name: "We read what you have", body: "As a customer would. You get a list of what works and what’s putting people off." },
      { name: "We agree what it says", body: "What you do, who it’s for, why you, and what to do next. Nothing gets designed until this is right." },
      { name: "You watch it take shape", body: "You get a private link and try it on your own phone while there’s still time to change things." },
      { name: "You get the keys", body: "Your domain, your accounts, your site. We show you how to change things without us." },
    ],
    unless:
      "If your site is sound and only needs better words or a quicker way to reach you, we’ll say so. That’s a smaller job, and it’s the right one.",
    cta: "Talk about a website",
  },
  {
    slug: "website-engine-optimization",
    focus: "discoverability",
    sign: "Found",
    hour: "sunrise",
    from: 440,
    to: 600,
    nav: "Getting found",
    name: "Getting found online",
    title: "Get found on Google and in AI answers",
    summary:
      "We help people find your business when they search for what you do, and correct the details that Google and AI assistants rely on.",
    audience: "Businesses that are hard to find online, or described wrongly when they are found.",
    line: "Be there when someone nearby goes looking.",
    intro:
      "People search for their problem, not for your name. We make sure your site says what you do and where you do it, that Google can read every page, and that your details match everywhere they appear.",
    familiar: [
      "You come up when people search your name, and nowhere when they search what you do.",
      "Google still shows your old phone number.",
      "Someone with worse work than yours always shows up first.",
      "Somebody asked an AI assistant about you, and it made things up.",
    ],
    does: [
      { name: "Pages that match the search", body: "A clear page for each thing you do and each place you do it, written for the person who needs it." },
      { name: "Details that agree", body: "Your name, address, hours and number, the same on your site, on Google and anywhere else that lists you." },
      { name: "Nothing in the way", body: "We fix slow pages, dead links and pages that search engines can’t open." },
      { name: "Straight answers", body: "The questions customers really ask, answered plainly enough that a person or a search tool can repeat them." },
    ],
    steps: [
      { name: "See where you stand", body: "What shows up today, what doesn’t, and what it says about you." },
      { name: "Fix what’s broken", body: "The faults that stop people or search engines getting to your pages." },
      { name: "Write what’s missing", body: "The services, places and answers nobody has put into words yet." },
      { name: "Show you what moved", body: "Good or bad. You see the same numbers we see." },
    ],
    unless:
      "Nobody can honestly promise you first place on Google. If someone does, keep your wallet shut. We fix what’s in the way and show you what changed.",
    cta: "Talk about getting found",
  },
  {
    slug: "ai-systems",
    focus: "ai",
    sign: "Answered",
    hour: "late",
    from: 620,
    to: 730,
    nav: "Answering calls and messages",
    name: "Call and message answering",
    title: "Calls and messages answered, day and night",
    summary:
      "An AI assistant that answers calls and chats using information you approve, books people in, takes messages and hands over to you when it should.",
    audience: "Businesses that miss calls while they work, or answer the same questions every day.",
    line: "Your calls get answered, even when you can’t pick up.",
    intro:
      "An AI assistant answers by phone or chat, from what you’ve told it. It deals with the everyday questions, books people in, and passes anything tricky to you.",
    familiar: [
      "You call people back at seven, and they’ve already found someone.",
      "You answer the same five questions all day long.",
      "The phone only rings when your hands are full.",
      "Nobody answers on a Sunday. Things break on Sundays.",
    ],
    does: [
      { name: "It picks up", body: "By phone or by chat, whatever the time." },
      { name: "It knows your business", body: "Your hours, prices, areas and rules, written down and approved by you." },
      { name: "It books, or takes a message", body: "Connected to the calendar and tools you already use, wherever they allow it." },
      { name: "It knows when to stop", body: "If it isn’t sure, it’s built to say so and pass the person to you. We test it on your prices before it goes live." },
      { name: "It sorts the inbox", body: "It can read what comes in, draft replies and put the urgent ones on top. You press send." },
    ],
    steps: [
      { name: "List the questions", body: "What people ask, what the right answer is, and which ones should always come to you." },
      { name: "Agree what it may do", body: "Answer? Book? Take a message? You decide, and we test that it sticks to it." },
      { name: "Try to break it", body: "We test it with easy questions, awkward ones and ones it must refuse. You should too." },
      { name: "Switch it on", body: "You can read every conversation, change what it knows, and turn it off whenever you like." },
    ],
    unless: "If you get three calls a week, you don’t need this. Pick up the phone. People like that.",
    cta: "Talk about answering",
  },
  {
    slug: "lead-follow-up-systems",
    focus: "follow-up",
    sign: "Followed up",
    hour: "afternoon",
    from: 880,
    to: 1000,
    nav: "Following up",
    name: "Follow-up",
    title: "Follow-up for quotes and inquiries",
    summary:
      "Every inquiry and quote gets followed up on time, in your words, and the messages stop as soon as the customer replies.",
    audience: "Businesses that send quotes and get inquiries, but don’t always have time to chase them.",
    line: "Every quote gets chased. Politely, and without you remembering.",
    intro:
      "A lot of quotes never get a no. They just go quiet. We set up a short run of messages in your own words that goes out on time and stops the moment someone replies.",
    familiar: [
      "You sent a pile of quotes last month and can only account for half.",
      "You always mean to call people back on Friday. Friday is always busy.",
      "People reach you by text, email, Instagram and your cousin.",
      "You just found a good job in the junk folder. It’s from March.",
    ],
    does: [
      { name: "One list of everyone who asked", body: "Wherever they came from, they land in the same place." },
      { name: "Messages that sound like you", body: "Short, useful and few. You approve every word before it’s ever sent." },
      { name: "It stops by itself", body: "The moment someone replies, the messages stop and a person takes over." },
      { name: "A nudge for your side too", body: "If something needs a real phone call, the right person gets told." },
      { name: "Booking without the back and forth", body: "People pick a time that’s actually free." },
    ],
    steps: [
      { name: "Follow the trail", body: "We trace what happens to an inquiry today, and find where it goes missing." },
      { name: "Write the messages", body: "With you, for your customers. What goes out, when, and when to give up." },
      { name: "Join it up", body: "Your inbox, your forms and your calendar, tested with real situations before it goes live." },
      { name: "Hand it over", body: "You can see what’s still open and change any message without calling us." },
    ],
    unless:
      "Follow-up can’t rescue a price people think is wrong. It makes sure the ones who simply got busy hear from you again.",
    cta: "Talk about follow-up",
  },
  {
    slug: "business-systems",
    focus: "systems",
    sign: "Sorted",
    hour: "evening",
    from: 1000,
    to: 1110,
    nav: "Keeping track",
    name: "Tools for keeping track",
    title: "Keep customers, jobs and quotes in one place",
    summary:
      "One place for customers, quotes, jobs and the numbers you check, set up around the way your business already works.",
    audience: "Businesses running on notebooks, inboxes and memory, or on software nobody uses.",
    line: "Know who’s waiting on you without asking around.",
    intro:
      "Who asked, what you quoted, who’s booked, who hasn’t paid. We put it in one place your team will actually open, set up around the way you already work.",
    familiar: [
      "The only way to find out about a job is to call whoever’s on it.",
      "The same address gets typed into three different places.",
      "There is a spreadsheet. One person understands it.",
      "You paid for software, then went back to the notebook.",
    ],
    does: [
      { name: "One list of customers", body: "Who they are, what they wanted, what was said, and when." },
      { name: "Every job has a next step", body: "And somebody’s name beside it." },
      { name: "Tools that talk to each other", body: "Type it once. It shows up everywhere it’s needed." },
      { name: "The few numbers you check", body: "On one page and up to date, without losing an afternoon to a spreadsheet." },
      { name: "Training that sticks", body: "We show your team how it works, using their own jobs as the examples." },
    ],
    steps: [
      { name: "Watch how work moves", body: "How a job arrives, who touches it and where it gets stuck, before anyone talks about software." },
      { name: "Pick the simplest thing", body: "Often it’s a tool you already pay for, set up properly." },
      { name: "Move everything across", body: "Carefully, so nobody has to stop working while it happens." },
      { name: "Show your team", body: "Until they’re comfortable. Then it’s yours." },
    ],
    unless: "If the software you have can do the job, we’ll set that up properly instead of selling you something new.",
    cta: "Talk about keeping track",
  },
];

export function getService(slug: ServiceSlug): Service {
  const found = services.find((s) => s.slug === slug);
  if (!found) throw new Error(`Unknown service: ${slug}`);
  return found;
}
