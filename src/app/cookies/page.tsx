import type { Metadata } from "next";
import Link from "next/link";
import { PageHead, Read } from "@/components/site/Page";
import { site } from "@/content/site";
import { breadcrumbSchema, graph } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Cookies",
  description: "This site sets no cookies and stores nothing in your browser. Here’s how visits are still counted, and exactly what is sent.",
  path: "/cookies",
});

/**
 * If anything is ever added that stores something in the browser, this page
 * changes in the same commit and the new thing asks first.
 */
const SECTIONS = [
  {
    title: "Nothing is stored",
    body: [
      "No cookies, for statistics, advertising, preferences or anything else. Nothing is kept in your browser by any other route either. Close the tab and your browser holds nothing this site put there.",
    ],
  },
  {
    title: "Visits are still counted",
    body: [
      "We use Google Analytics to count which pages are read, the site or search that sent people, their country and region, the kind of device, which buttons and demonstrations are pressed, and whether somebody reached the end of a page.",
      "Your browser never talks to Google for this. Pages send a short note to our own server, and the server passes it on. Your network address isn’t passed on, only the country and region it points to.",
      "Each visit gets a random number, sent with each note so the pages of one visit can be counted together. Your browser forgets it when you close the tab, so we can’t recognize you next time. No name, email address or anything you type is ever included.",
    ],
  },
  {
    title: "Why there’s no banner",
    body: [
      "A cookie banner asks permission to store things in your browser. This site doesn’t, so there’s nothing to agree to.",
      <>
        If you’d rather not be counted at all, block requests to <code>/api/track</code> with a content blocker. The site works the same
        without it.
      </>,
    ],
  },
  {
    title: "Nothing from anyone else",
    body: ["Fonts, pictures and scripts all come from this site. There are no advertising trackers, embeds or social widgets."],
  },
  {
    title: "Check for yourself",
    body: [
      "Open your browser’s developer tools and look under Application, or Storage in Firefox. It’s empty.",
      <>
        If you send the form, what you typed is covered on the <Link href="/privacy">privacy page</Link>. Any questions, write to{" "}
        <a href={`mailto:${site.email}`}>{site.email}</a>.
      </>,
    ],
  },
];

export default function CookiesPage() {
  return (
    <>
      <PageHead sign="None" title="Cookies" lede="Not one. This page is short for a good reason." hour="evening" from={1010} to={1070} />
      <Read sections={SECTIONS} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: graph([
            breadcrumbSchema([
              { name: "Home", path: "/" },
              { name: "Cookies", path: "/cookies" },
            ]),
          ]),
        }}
      />
    </>
  );
}
