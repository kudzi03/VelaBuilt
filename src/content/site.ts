/**
 * VELABUILT — canonical entity definition.
 *
 * Everything that describes *who VelaBuilt is* resolves here: metadata,
 * structured data, navigation, footer and on-page copy. One source keeps the
 * entity consistent for people, search engines and answer engines alike.
 */

import { resolveSiteOrigin } from "@/lib/site-origin";

export const site = {
  name: "VelaBuilt",
  legalName: "VelaBuilt",
  /**
   * The canonical origin. next.config.ts resolves it once at build time and
   * inlines it as NEXT_PUBLIC_SITE_URL, so this reads the same value in every
   * bundle. Only that variable is passed through — never `process.env` whole —
   * so the bundler can inline it. See src/lib/site-origin.ts.
   */
  url: resolveSiteOrigin({
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  }).origin,
  email: "jace@velabuilt.com",

  /**
   * Direct lines — OFF until real values are supplied. `null` renders nothing
   * anywhere: no tel: link in the header or footer, no booking link on /start
   * or in the confirmation, no telephone in structured data. Never fill these
   * with a placeholder; a wrong number is worse than no number. Malformed
   * values fail the build (see assertContact below).
   *
   *   phone       { display: "+44 20 0000 0000", e164: "+442000000000" }
   *   bookingUrl  "https://…" — an external scheduling page, opened in a new tab
   */
  phone: null as { readonly display: string; readonly e164: string } | null,
  bookingUrl: null as string | null,

  locale: "en_US",

  tagline: "You do the work. We’ll handle the website, the calls and the follow-up.",
  shortDescription:
    "VelaBuilt makes websites for service businesses, and adds the tools that answer calls, follow up on quotes and keep track of customers.",
  longDescription:
    "VelaBuilt makes websites for service businesses: roofers, clinics, trainers, workshops, restaurants and others who earn their living by doing good work. We also set up the tools around the website: an AI assistant that answers calls and messages with information you approve, follow-up that goes out on time and stops when someone replies, and one place to see every customer, quote and job.",

  social: {
    instagram: "https://www.instagram.com/velabuilt",
  },
} as const;

function assertContact(): void {
  if (site.phone && !/^\+[1-9]\d{6,14}$/.test(site.phone.e164)) {
    throw new Error(`site.phone.e164 must be E.164 (e.g. +442000000000), got "${site.phone.e164}"`);
  }
  if (site.bookingUrl && !/^https:\/\/[^\s]+$/.test(site.bookingUrl)) {
    throw new Error(`site.bookingUrl must be an https:// URL, got "${site.bookingUrl}"`);
  }
}
assertContact();

export const primaryNav = [
  { label: "Our work", href: "/work" },
  { label: "What we do", href: "/what-we-do" },
  { label: "About", href: "/about" },
] as const;

export const footerNav = [
  {
    heading: "What we do",
    links: [
      { label: "Websites", href: "/website-conversion-systems" },
      { label: "Getting found", href: "/website-engine-optimization" },
      { label: "Answering calls and messages", href: "/ai-systems" },
      { label: "Following up", href: "/lead-follow-up-systems" },
      { label: "Keeping track", href: "/business-systems" },
    ],
  },
  {
    heading: "VelaBuilt",
    links: [
      { label: "Our work", href: "/work" },
      { label: "About", href: "/about" },
      { label: "How we work", href: "/approach" },
      { label: "SEO in Harare", href: "/hardest-working-seo-expert-in-harare" },
    ],
  },
  {
    heading: "Get in touch",
    links: [
      { label: "Start a project", href: "/start" },
      { label: site.email, href: `mailto:${site.email}` },
      ...(site.phone ? [{ label: site.phone.display, href: `tel:${site.phone.e164}` }] : []),
      { label: "Instagram", href: site.social.instagram },
    ],
  },
] as const;

/** What VelaBuilt does not claim. Shown in the footer and in /llms.txt. */
export const disclosures = [
  "Example businesses, calls and messages on this site are made up, and say so.",
  "We don’t publish results we can’t prove, and we don’t promise rankings or sales.",
] as const;
