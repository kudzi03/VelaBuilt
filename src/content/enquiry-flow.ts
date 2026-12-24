/**
 * START A PROJECT — the progressive enquiry.
 *
 * Deliberately short: one focus question, at most two branch questions, then
 * the minimum needed to continue the conversation. The flow is data so the
 * client renderer, the server validator and the confirmation summary all
 * agree on what a valid enquiry looks like.
 */

export const FOCUS_OPTIONS = [
  "website",
  "discoverability",
  "ai",
  "follow-up",
  "systems",
  "automation",
  "not-sure",
] as const;

export type Focus = (typeof FOCUS_OPTIONS)[number];

export interface FlowOption {
  readonly value: string;
  readonly label: string;
}

export interface FlowStep {
  readonly id: string;
  readonly question: string;
  readonly multi?: boolean;
  readonly options: readonly FlowOption[];
}

export const focusLabel: Record<Focus, string> = {
  website: "A website",
  discoverability: "Getting found",
  ai: "Answering calls and messages",
  "follow-up": "Following up",
  systems: "Keeping track",
  automation: "Less admin",
  "not-sure": "Not sure yet",
};

/** The same words on the form, in the email and in the sheet. */
export const focusStep: FlowStep = {
  id: "focus",
  question: "What do you need most?",
  options: FOCUS_OPTIONS.map((value) => ({ value, label: focusLabel[value] })),
};

/** Second question, chosen by focus. */
export const branchSteps: Record<Focus, FlowStep> = {
  website: {
    id: "website-problem",
    question: "What is the website getting wrong?",
    multi: true,
    options: [
      { value: "looks-dated", label: "It looks smaller than the business is" },
      { value: "unclear", label: "Visitors cannot tell what we do" },
      { value: "no-enquiries", label: "People visit but do not get in touch" },
      { value: "mobile", label: "It is poor on a phone" },
      { value: "slow", label: "It is slow or unreliable" },
      { value: "outgrown", label: "We have outgrown it" },
    ],
  },
  "follow-up": {
    id: "follow-up-problem",
    question: "Where does it break down?",
    multi: true,
    options: [
      { value: "capture", label: "Inquiries arrive in too many places" },
      { value: "speed", label: "We reply too slowly" },
      { value: "chasing", label: "Quotes go out and are never chased" },
      { value: "visibility", label: "Nobody can see what is open" },
      { value: "booking", label: "Booking a call takes too many messages" },
      { value: "records", label: "The details live in someone’s head" },
    ],
  },
  automation: {
    id: "automation-problem",
    question: "What work gets repeated most?",
    multi: true,
    options: [
      { value: "data-entry", label: "Re-typing the same information" },
      { value: "quotes", label: "Producing quotes and estimates" },
      { value: "scheduling", label: "Scheduling and reminders" },
      { value: "reporting", label: "Assembling reports" },
      { value: "handoffs", label: "Passing work between people or tools" },
      { value: "admin", label: "General admin nobody has time for" },
    ],
  },
  ai: {
    id: "ai-problem",
    question: "Where could an assistant save your team time?",
    multi: true,
    options: [
      { value: "enquiries", label: "Reading and sorting incoming inquiries" },
      { value: "drafting", label: "Drafting replies and documents" },
      { value: "reception", label: "Answering common questions first" },
      { value: "summarising", label: "Summarizing calls, notes or documents" },
      { value: "classifying", label: "Sorting requests and sending them to the right person" },
      { value: "unsure", label: "Not sure yet" },
    ],
  },
  systems: {
    id: "systems-problem",
    question: "What would you like to keep in one place?",
    multi: true,
    options: [
      { value: "crm", label: "Customer details and possible new work" },
      { value: "enquiries", label: "Inquiries, and who is dealing with them" },
      { value: "dashboards", label: "The numbers we run the business on" },
      { value: "jobs", label: "Jobs, projects or bookings" },
      { value: "integrations", label: "Tools that do not share information" },
      { value: "unsure", label: "Not sure yet" },
    ],
  },
  discoverability: {
    id: "discoverability-problem",
    question: "What is making it hard for customers to find you?",
    multi: true,
    options: [
      { value: "search", label: "We do not appear in search" },
      { value: "local", label: "We are invisible locally" },
      { value: "indexing", label: "Search engines cannot find some of our pages" },
      { value: "ai-answers", label: "AI assistants describe us wrongly" },
      { value: "content", label: "We do not answer what people ask" },
      { value: "measurement", label: "We cannot tell what is working" },
    ],
  },
  "not-sure": {
    id: "not-sure-context",
    question: "What made you look today?",
    options: [
      { value: "losing-work", label: "We are losing work we should be winning" },
      { value: "growth", label: "We are growing and the systems are straining" },
      { value: "manual", label: "Too much is manual" },
      { value: "appearance", label: "We look behind our competitors" },
      { value: "advice", label: "We want an honest assessment" },
    ],
  },
};

/** Third question, common to every branch. */
export const timelineStep: FlowStep = {
  id: "timeline",
  question: "When would you want this underway?",
  options: [
    { value: "now", label: "Now" },
    { value: "quarter", label: "Within a few months" },
    { value: "planning", label: "Planning ahead" },
    { value: "exploring", label: "Exploring options" },
  ],
};

/** Ordered step ids for a given focus — used by client and server alike. */
export function stepsForFocus(focus: Focus): readonly FlowStep[] {
  return [focusStep, branchSteps[focus], timelineStep];
}

export function labelForAnswer(stepId: string, value: string): string {
  const step =
    stepId === focusStep.id
      ? focusStep
      : stepId === timelineStep.id
        ? timelineStep
        : Object.values(branchSteps).find((candidate) => candidate.id === stepId);
  return step?.options.find((option) => option.value === value)?.label ?? value;
}
