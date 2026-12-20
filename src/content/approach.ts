/**
 * HOW A PROJECT RUNS — the stages and the working principles.
 * Shared by /approach and the homepage, so the two never drift.
 */

export const STAGES = [
  {
    title: "Understand the problem",
    body: "We look at where work is getting lost, what you have already tried and what is in the way before recommending anything.",
  },
  {
    title: "Establish what is true",
    body: "We check what your website and tools do today, where enquiries go and what you can actually measure. A rebuild may not be needed.",
  },
  {
    title: "Show you how it will work",
    body: "You can try a working example before the whole project is finished and tell us what needs to change.",
  },
  {
    title: "Build what you need",
    body: "We focus on the problem you came to solve and leave room to add more later if it helps.",
  },
  {
    title: "Hand over the controls",
    body: "We give you access, clear instructions and a walkthrough. Your team should be able to change a follow-up message without calling us.",
  },
] as const;

export const PRINCIPLES = [
  {
    title: "Problems before terminology",
    body: "You should not have to learn technical terms to tell us what is going wrong. We explain the proposed fix in words you can use.",
  },
  {
    title: "No invented proof",
    body: "No fabricated testimonials, no borrowed client logos, no ranking screenshots, no dashboards of made-up numbers. Concepts are labeled concepts. Demonstrations are labeled demonstrations.",
  },
  {
    title: "Your team stays in charge",
    body: "Tools can handle routine steps. A person makes decisions that affect the business or a customer.",
  },
  {
    title: "The website needs to work well",
    body: "A beautiful website still needs to load quickly, work on a phone and be easy for everyone to use.",
  },
  {
    title: "You own it",
    body: "Your accounts, information and domain belong to you. We show you how to access and take your information with you.",
  },
  {
    title: "We will say no",
    body: "If the work will not achieve what you want, or the timing is wrong, we say so before an invoice exists rather than after.",
  },
] as const;
