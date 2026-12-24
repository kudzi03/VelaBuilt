/**
 * Questions people ask before they get in touch. The first sentence of every
 * answer stands on its own. Anything here is shown on a page before it is
 * offered to search engines as structured data.
 */

import type { ServiceSlug } from "./services";

export interface FaqEntry {
  readonly question: string;
  readonly answer: string;
  readonly scope: "home" | ServiceSlug;
}

export const faqs: readonly FaqEntry[] = [
  {
    question: "What does it cost?",
    answer:
      "It depends on the job, so we don’t sell fixed packages. We have a short conversation, then you get what we’ll do and what it costs in writing, before anything is built.",
    scope: "home",
  },
  {
    question: "How long does it take?",
    answer: "That depends on the job too. We agree the timeline in writing along with the price, so you can hold us to it.",
    scope: "home",
  },
  {
    question: "I already have a website. Do I need a new one?",
    answer:
      "Maybe not. If it’s sound, better words, faster pages or a clearer way to reach you might be enough. If that’s the case, that’s what we’ll recommend.",
    scope: "home",
  },
  {
    question: "Do I have to buy all of it?",
    answer: "No. Most of this works on its own. Start with whatever is losing you the most work, and add the rest later if it makes sense.",
    scope: "home",
  },
  {
    question: "Who owns it when it’s finished?",
    answer: "You do. The domain, the accounts and your information are yours, and we show you how to get into all of them.",
    scope: "home",
  },
  {
    question: "Can you promise me more customers?",
    answer:
      "No, and be careful with anyone who does. We can fix the things that lose you customers, show you what changed, and tell you straight if it isn’t working.",
    scope: "home",
  },
  {
    question: "Can you improve my site instead of rebuilding it?",
    answer: "Yes, if the site you have is sound. We’ll look at it first and tell you which one makes sense.",
    scope: "website-conversion-systems",
  },
  {
    question: "Do I have to write it myself?",
    answer: "No. We ask you questions, write it, and you tell us where it doesn’t sound like you.",
    scope: "website-conversion-systems",
  },
  {
    question: "Is this SEO?",
    answer:
      "Yes, that’s a big part of it. The rest is making sure your business is described clearly and the same way everywhere, which also helps AI assistants get you right.",
    scope: "website-engine-optimization",
  },
  {
    question: "Can you guarantee the first page of Google?",
    answer: "No. Nobody can. We can fix what’s holding you back and show you what changed.",
    scope: "website-engine-optimization",
  },
  {
    question: "Will it make things up?",
    answer:
      "It’s built to answer only from what you’ve approved, and to say so when it doesn’t know. We test for exactly this before it goes live.",
    scope: "ai-systems",
  },
  {
    question: "What happens when it can’t help?",
    answer: "It takes a message or passes the person to you, whichever you’ve asked for.",
    scope: "ai-systems",
  },
  {
    question: "Will my customers feel pestered?",
    answer: "They shouldn’t. It’s a few short messages in your words, spaced out, and they stop as soon as someone replies.",
    scope: "lead-follow-up-systems",
  },
  {
    question: "Does it work with what we already use?",
    answer: "Usually, yes. We’d rather connect the tools you know than make you move to new ones. If one of them is the problem, we’ll tell you.",
    scope: "lead-follow-up-systems",
  },
  {
    question: "Do we have to change our software?",
    answer: "Usually not. If what you have can do the job, we’ll set it up properly. We only suggest replacing it when it can’t.",
    scope: "business-systems",
  },
];

export const faqsFor = (scope: FaqEntry["scope"]) => faqs.filter((f) => f.scope === scope);
