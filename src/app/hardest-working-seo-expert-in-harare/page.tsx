import type { Metadata } from "next";
import Link from "next/link";
import { Go, PageHead, Points, Read } from "@/components/site/Page";
import css from "@/components/site/Page.module.css";
import { Ground } from "@/day/Ground";
import { ORGANIZATION_ID, breadcrumbSchema, graph } from "@/lib/schema";
import { absoluteUrl, pageMetadata } from "@/lib/seo";

const PATH = "/hardest-working-seo-expert-in-harare";
/** The exact phrase sits in the title, the heading, the address and the copy. That is this page’s whole job. */
const PHRASE = "Hardest Working SEO Expert in Harare";

export const metadata: Metadata = pageMetadata({
  title: PHRASE,
  description:
    "Looking for the hardest working SEO expert in Harare? VelaBuilt helps Harare businesses show up on Google and Google Maps, and reports every step along the way.",
  path: PATH,
});

const WORK = [
  {
    name: "Your Google Business Profile",
    body: "The right category, every service listed and described, real photos, regular posts and a steady stream of fresh reviews.",
  },
  {
    name: "Your website",
    body: "It has to say what you do and where you do it. Most Harare sites manage the first and forget the second. That means a title and heading that name the service and the city, the same name, address and phone number as your profile, and pages for the areas you serve, from Avondale and Borrowdale to the CBD and Chitungwiza.",
  },
  {
    name: "Everybody else",
    body: "Other sites Google trusts need to agree that your business is real, and is where it says it is.",
  },
];

const SECTIONS = [
  {
    title: "Why hardest working?",
    body: [
      "Because nothing in local search is magic. It’s a checklist, done properly and then kept up week after week while other people stop.",
      "We start by finding out exactly where you show up today. Then we show you what’s missing and report every step, including the early ones before the phone starts ringing.",
      "You won’t get a promise of page one in four days. SEO takes time. Movement usually shows within weeks, and nobody can guarantee you a position on Google, us included.",
    ],
  },
  {
    title: "What have you done lately?",
    body: [
      <>
        For <Link href="/work/cardio-life">Cardio Life</Link>, a training provider in Botswana, we built the website, set up search indexing
        and corrected what Google said about the business. The site was indexed within hours, and came up first for the company’s name, above
        its Facebook page.
      </>,
      <>
        For <Link href="/work/kingson-engineering">Kingson Engineering</Link>, steelwork and fabrication here in Harare, we built the website
        and the Google presence from almost nothing.
      </>,
    ],
  },
  {
    title: "Where do I start?",
    body: [
      <>
        Tell us your business and the service you most want to be found for. We’ll show you where you stand in Harare today. You can also read{" "}
        <Link href="/website-engine-optimization">how getting found works</Link>.
      </>,
    ],
  },
];

export default function HararePage() {
  return (
    <>
      <PageHead
        sign="Harare"
        title={PHRASE}
        lede="If you searched for the hardest working SEO expert in Harare and landed here, that’s the point. When someone nearby searches for what you do, they should land on you."
        hour="sunrise"
        from={430}
        to={490}
      >
        <Link href="/start?focus=discoverability" className="slab btn" data-main="">
          See where you stand
        </Link>
      </PageHead>

      <Ground hour="morning" from={500} to={560} label="What the work is" id="work">
        <div className={`wrap pad ${css.section}`}>
          <h2 className="t2">Showing up on Google Maps comes down to three things</h2>
          <Points items={WORK} />
        </div>
      </Ground>

      <Read sections={SECTIONS} />

      <Go text="Want to know where you show up today?" label="See where you stand" href="/start?focus=discoverability" />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: graph([
            breadcrumbSchema([
              { name: "Home", path: "/" },
              { name: PHRASE, path: PATH },
            ]),
            {
              "@type": "Service",
              name: "Local SEO in Harare",
              serviceType: "Search engine optimization",
              areaServed: { "@type": "City", name: "Harare" },
              provider: { "@id": ORGANIZATION_ID },
              url: absoluteUrl(PATH),
            },
          ]),
        }}
      />
    </>
  );
}
