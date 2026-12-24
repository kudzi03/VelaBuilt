import type { Metadata } from "next";
import Link from "next/link";
import { Go, PageHead, Points } from "@/components/site/Page";
import css from "@/components/site/Page.module.css";
import { site } from "@/content/site";
import { Ground } from "@/day/Ground";
import { ORGANIZATION_ID, breadcrumbSchema, graph } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "About",
  description:
    "VelaBuilt makes websites for service businesses and sets up the tools that answer calls, follow up on quotes and keep track of customers. Here’s what we’re like to work with.",
  path: "/about",
});

const LIKE = [
  { name: "We talk like people", body: "No jargon on the site, in the quote or on a call. If we say something you don’t follow, that’s ours to fix." },
  { name: "We’ll tell you no", body: "If you don’t need the thing you came for, you’ll hear that before there’s an invoice." },
  { name: "You try it before we finish it", body: "You get something that works, on your own phone, while there’s still time to change it." },
  { name: "You keep the keys", body: "Your domain, your accounts and your customer information belong to you, and we show you how to get into all of them." },
];

const NOT = [
  "Reviews we wrote ourselves.",
  "Results we didn’t measure.",
  "A promise of first place on Google.",
  "An invented business that doesn’t say it’s invented.",
];

export default function AboutPage() {
  return (
    <>
      <PageHead
        sign={site.name}
        title="We look after everything around the job, so you can do the job."
        lede="VelaBuilt makes websites for service businesses, then sets up what happens after someone gets in touch: who answers, who follows up, and where it’s all written down."
        hour="sunset"
        from={1110}
        to={1150}
      />

      <Ground hour="noon" from={740} to={780} label="What we’re like to work with" id="like">
        <div className={`wrap pad ${css.section}`}>
          <h2 className="t2">What we’re like to work with</h2>
          <Points items={LIKE} />
          <p>
            <Link href="/approach">How a job goes, start to finish</Link>
          </p>
        </div>
      </Ground>

      <Ground hour="night" from={1274} to={1300} label="What you won’t find here" id="not">
        <div className={`wrap pad ${css.unless}`}>
          <h2 className="t3">What you won’t find on this site</h2>
          <ul className={css.nots}>
            {NOT.map((n) => (
              <li key={n} className="t1">
                {n}
              </li>
            ))}
          </ul>
        </div>
      </Ground>

      <Ground hour="morning" from={500} to={560} label="About this website" id="this-site">
        <div className={`wrap pad ${css.unless}`}>
          <h2 className="t3">About this website</h2>
          <div className={css.stack}>
            <p className="t1">The letters aren’t a video.</p>
            <p className="lede">
              Your browser builds them from whatever name you type and lights them the way the sun would at that time of day. Scroll, and
              every shadow on the page follows.
            </p>
            <p>
              We wrote it for this site, without an off-the-shelf 3D kit, so it stays light enough for a phone. If your device can’t draw it,
              or you’ve asked for less motion, you get a still version and all the same words. Nothing is stored in your browser.
            </p>
          </div>
        </div>
      </Ground>

      <Go text="Tell us about yours." />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: graph([
            breadcrumbSchema([
              { name: "Home", path: "/" },
              { name: "About", path: "/about" },
            ]),
            {
              "@type": "AboutPage",
              name: `About ${site.name}`,
              description: site.longDescription,
              url: `${site.url}/about`,
              mainEntity: { "@id": ORGANIZATION_ID },
            },
          ]),
        }}
      />
    </>
  );
}
