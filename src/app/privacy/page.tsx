import type { Metadata } from "next";
import { PageHead, Read } from "@/components/site/Page";
import { site } from "@/content/site";
import { breadcrumbSchema, graph } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Privacy",
  description: "What VelaBuilt collects when you visit or send an inquiry, why, how long it is kept, and how to have it removed.",
  path: "/privacy",
});

const mail = <a href={`mailto:${site.email}`}>{site.email}</a>;

/**
 * Written against what the site really does: one form, one endpoint, visits
 * counted through our own server (src/lib/analytics.ts), nothing stored in the
 * browser. If any of that changes, this page changes in the same commit.
 */
const SECTIONS = [
  {
    title: "While you look around",
    body: [
      "We count visits with Google Analytics: which pages are read, roughly where the visit came from (country, and the site or search that sent it), the kind of device and browser, and which buttons are pressed.",
      "Your browser never talks to Google for this. Pages send a short note to our own server, and the server passes it on without your network address, only the country and region it points to. No cookies are set and nothing is written to your browser, so a later visit can’t be linked to this one.",
      "Google Analytics never receives your name, your email address or anything you type. When an inquiry is sent, it’s told only that one was sent and what it was about, for example a website or follow-up.",
    ],
  },
  {
    title: "The name you type on the home page",
    body: [
      "It stays in the page. So do the lines you tick under “Sound familiar?”. Neither is saved or sent anywhere unless you go on to send the contact form, where you can see both and change them first.",
    ],
  },
  {
    title: "When you send the form",
    body: [
      "We receive what you typed: your name, your email address, your business name and website if you gave them, what you need, and your message.",
      "We use it to reply and to carry on that conversation. That’s all. You aren’t added to a mailing list, and we don’t sell, rent or share your details for anyone else’s marketing.",
    ],
  },
  {
    title: "Where it goes",
    body: [
      "Your inquiry is delivered to VelaBuilt. It may also go into the tools we use to keep track of our own work, as a record of the inquiry and a reminder to reply.",
    ],
  },
  {
    title: "How long we keep it",
    body: [
      "Inquiries that don’t become projects are removed within twelve months. If we do work together, we keep the correspondence while we’re working and for as long afterward as our records require.",
    ],
  },
  {
    title: "What we don’t keep",
    body: [
      "To stop the form being flooded, the server briefly remembers which network address a request came from. That lives in memory only. It isn’t written to a database, isn’t linked to your inquiry, and is gone when the server restarts.",
      "What you write in the form never goes into our server logs.",
    ],
  },
  {
    title: "The demonstrations",
    body: [
      "The restaurant, the phone call, the chat and the customer list on this site are made up. They run in your browser, and nothing you do in them is stored or sent.",
    ],
  },
  {
    title: "Your information, your say",
    body: [<>Ask us what we hold about you, or to correct it or delete it, at any time. Write to {mail}.</>],
  },
];

export default function PrivacyPage() {
  return (
    <>
      <PageHead
        sign="Yours"
        title="Privacy"
        lede="Short, because this site does very little with your information."
        hour="late"
        from={640}
        to={700}
      />
      <Read sections={SECTIONS} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: graph([
            breadcrumbSchema([
              { name: "Home", path: "/" },
              { name: "Privacy", path: "/privacy" },
            ]),
          ]),
        }}
      />
    </>
  );
}
