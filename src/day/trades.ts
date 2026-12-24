/**
 * EXAMPLE BUSINESSES
 *
 * None of these exist. They let someone see the page working before they type
 * their own name, and every demonstration that uses them says it is a sample.
 */

export type TradeId = "roofing" | "clinic" | "training" | "welding" | "restaurant";

export interface Question {
  ask: string;
  /** Index into facts, or null when the owner has not said. */
  fact: number | null;
}

export interface Trade {
  id: TradeId;
  /** On the button: "Roofer". */
  label: string;
  /** In a sentence: "the next roofer". */
  noun: string;
  name: string;
  search: string;
  /** The page a customer hopes to land on. */
  page: { title: string; blurb: string; headline: string; does: string; where: string; proof: string; action: string };
  call: {
    from: string;
    job: string;
    lines: readonly (readonly ["caller" | "you", string])[];
    booked: string;
  };
  quote: { who: string; job: string };
  /** What the owner has told the assistant. The first one can be switched. */
  facts: { switch: { label: string; open: string; closed: string }; rest: readonly [string, string] };
  questions: readonly [Question, Question, Question, Question];
}

export const TRADES: Record<TradeId, Trade> = {
  roofing: {
    id: "roofing",
    label: "Roofer",
    noun: "roofer",
    name: "Dry Side Roofing",
    search: "roof leaking who can come today",
    page: {
      title: "Leaking roof? We can look at it this week",
      blurb: "What we fix, where we work, photos of recent roofs, and a number somebody answers.",
      headline: "Roof leaking? Send us a photo.",
      does: "Leaks, full re-roofs, gutters and flashing. Tile, metal and flat.",
      where: "Anywhere within an hour of the yard.",
      proof: "Before and after photos, with the street and the month.",
      action: "Call or send a photo",
    },
    call: {
      from: "Maya",
      job: "a leaking roof",
      lines: [
        ["caller", "Hi, there’s water coming through my bedroom ceiling."],
        ["you", "Sorry to hear that. I’m the AI assistant for {name}. Is it dripping right now?"],
        ["caller", "Yes. I’ve got a bucket under it."],
        ["you", "I can book someone for 8:30 tomorrow, or have the owner call you in the next hour."],
        ["caller", "8:30 tomorrow, please. It’s 14 Mill Lane."],
        ["you", "14 Mill Lane, tomorrow at 8:30. You’re booked, and I’ll text you the details."],
      ],
      booked: "Maya, ceiling leak, tomorrow 8:30 am",
    },
    quote: { who: "Daniel", job: "garage roof" },
    facts: {
      switch: { label: "Saturdays", open: "Open Saturdays, 8 am to noon.", closed: "Closed on Saturdays." },
      rest: ["Coming out to look at a leak is free.", "We cover anywhere within an hour of the yard."],
    },
    questions: [
      { ask: "Are you open Saturday?", fact: 0 },
      { ask: "What does it cost to look at a leak?", fact: 1 },
      { ask: "Do you come out as far as the airport?", fact: 2 },
      { ask: "Can you fit solar panels?", fact: null },
    ],
  },
  clinic: {
    id: "clinic",
    label: "Clinic",
    noun: "clinic",
    name: "Elm Street Clinic",
    search: "physio appointment after work",
    page: {
      title: "Physio appointments until 7 pm",
      blurb: "What we treat, who you’ll see, what it costs, and the times that are free this week.",
      headline: "Sore back? See someone after work.",
      does: "Backs, knees, shoulders and sports injuries. First visits are 45 minutes.",
      where: "On Elm Street, with parking behind the building.",
      proof: "Who you’ll see, with their names, faces and training.",
      action: "Pick a time",
    },
    call: {
      from: "Tom",
      job: "a new patient",
      lines: [
        ["caller", "Hello, I’ve hurt my knee running. Can someone see me this week?"],
        ["you", "Yes. I’m the AI assistant for {name}. Do evenings suit you, or daytime?"],
        ["caller", "Evenings, if you’ve got one."],
        ["you", "Thursday at 6:15 is free. First visits take 45 minutes. Shall I hold it?"],
        ["caller", "Yes please."],
        ["you", "You’re booked. I’ll text you the address and what to bring."],
      ],
      booked: "Tom, knee, first visit, Thursday 6:15 pm",
    },
    quote: { who: "Priya", job: "six-visit plan" },
    facts: {
      switch: { label: "Saturdays", open: "Open Saturdays, 9 am to 1 pm.", closed: "Closed on Saturdays." },
      rest: ["First visits take 45 minutes.", "There is parking behind the building."],
    },
    questions: [
      { ask: "Are you open Saturday?", fact: 0 },
      { ask: "How long is a first visit?", fact: 1 },
      { ask: "Is there anywhere to park?", fact: 2 },
      { ask: "Can you read my scan results?", fact: null },
    ],
  },
  training: {
    id: "training",
    label: "Trainer",
    noun: "trainer",
    name: "First Step Training",
    search: "first aid course for 20 staff",
    page: {
      title: "First aid training at your workplace",
      blurb: "Course lengths, group sizes, what the certificate covers, and how to get a quote.",
      headline: "Twenty staff to train? We come to you.",
      does: "First aid, fire safety and working at height. Half days and full days.",
      where: "At your workplace, or in our training room.",
      proof: "Accreditation numbers you can check, on the first page.",
      action: "Get a quote for your team",
    },
    call: {
      from: "Lerato",
      job: "a course for twenty",
      lines: [
        ["caller", "Hi, I need twenty people trained in first aid by the end of the month."],
        ["you", "We can help. I’m the AI assistant for {name}. Would that be at your site?"],
        ["caller", "Yes, we have a meeting room."],
        ["you", "Then it’s two groups of ten. I have the 21st or the 23rd. Which works?"],
        ["caller", "The 21st."],
        ["you", "I’ve held the 21st. You’ll have a written quote today, and a person will confirm it."],
      ],
      booked: "Lerato, first aid for 20, holding the 21st",
    },
    quote: { who: "Marcus", job: "fire safety course" },
    facts: {
      switch: { label: "Saturdays", open: "We train on Saturdays.", closed: "We don’t train on Saturdays." },
      rest: ["Groups are twelve people at most.", "Certificates are sent within two days."],
    },
    questions: [
      { ask: "Can you do a Saturday?", fact: 0 },
      { ask: "How many people in a group?", fact: 1 },
      { ask: "When do we get certificates?", fact: 2 },
      { ask: "Do you teach forklift driving?", fact: null },
    ],
  },
  welding: {
    id: "welding",
    label: "Welder",
    noun: "workshop",
    name: "Fair Weld",
    search: "steel sliding gate made to measure",
    page: {
      title: "Sliding gates, measured and made here",
      blurb: "Sizes we make, finishes you can pick, gates we’ve fitted, and what to send for a price.",
      headline: "Need a gate? Send us the width.",
      does: "Gates, railings, stairs and frames. Cut, welded and painted here.",
      where: "We measure and fit across the city.",
      proof: "Photos of finished jobs, with sizes and steel used.",
      action: "Send your measurements",
    },
    call: {
      from: "Ruth",
      job: "a four-meter gate",
      lines: [
        ["caller", "Hi, how much for a sliding gate, about four meters wide?"],
        ["you", "I’m the AI assistant for {name}. Is that opening measured, or a guess?"],
        ["caller", "A guess, really."],
        ["you", "Then let’s measure it first. Someone can come on Wednesday at 10, for free."],
        ["caller", "Wednesday’s good."],
        ["you", "You’re booked. You’ll have a written price the day after we measure."],
      ],
      booked: "Ruth, sliding gate, measure Wednesday 10 am",
    },
    quote: { who: "Sam", job: "steel staircase" },
    facts: {
      switch: { label: "Saturdays", open: "The workshop is open Saturdays until noon.", closed: "The workshop is closed on Saturdays." },
      rest: ["Measuring up is free.", "Steel gates are primed and painted before we fit them."],
    },
    questions: [
      { ask: "Are you open Saturday?", fact: 0 },
      { ask: "Do you charge to measure?", fact: 1 },
      { ask: "Will the gate come painted?", fact: 2 },
      { ask: "Can you repair a boat trailer?", fact: null },
    ],
  },
  restaurant: {
    id: "restaurant",
    label: "Restaurant",
    noun: "restaurant",
    name: "Long Table",
    search: "dinner for eight saturday night",
    page: {
      title: "Tables for groups, up to fourteen",
      blurb: "Tonight’s menu with prices, how we seat groups, and a table you can hold in a minute.",
      headline: "Eight of you? We have a table for that.",
      does: "Wood-fired food for sharing. Vegetarian and vegan on every course.",
      where: "Two streets back from the market. Easy to walk to.",
      proof: "The actual menu, with prices, before you sit down.",
      action: "Hold a table",
    },
    call: {
      from: "Ana",
      job: "a table for eight",
      lines: [
        ["caller", "Hi, do you have a table for eight on Saturday?"],
        ["you", "I’m the AI assistant for {name}. I have 6:30 or 8:45. Which is better?"],
        ["caller", "8:45. One of us is vegan."],
        ["you", "That’s easy, there’s a vegan dish on every course. What name shall I use?"],
        ["caller", "Ana."],
        ["you", "See you Saturday, Ana. I’ll text you to confirm on the day."],
      ],
      booked: "Ana, table for 8, Saturday 8:45 pm, one vegan",
    },
    quote: { who: "Joel", job: "office party" },
    facts: {
      switch: { label: "Mondays", open: "Open Mondays from 5 pm.", closed: "Closed on Mondays." },
      rest: ["There is a vegan dish on every course.", "Groups can be up to fourteen people."],
    },
    questions: [
      { ask: "Are you open Monday?", fact: 0 },
      { ask: "Do you have vegan food?", fact: 1 },
      { ask: "Can you seat fourteen?", fact: 2 },
      { ask: "Can we bring a band?", fact: null },
    ],
  },
};

export const TRADE_LIST = Object.values(TRADES);
