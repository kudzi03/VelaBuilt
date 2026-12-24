import type { Metadata } from "next";
import Image from "next/image";
import { Go, PageHead, Points } from "@/components/site/Page";
import css from "@/components/site/Page.module.css";
import { works } from "@/content/work";
import { Ground } from "@/day/Ground";
import { ORGANIZATION_ID, breadcrumbSchema, graph } from "@/lib/schema";
import { absoluteUrl, pageMetadata } from "@/lib/seo";

const PATH = "/work/kingson-engineering";
const project = works.find((w) => w.href === PATH)!;

export const metadata: Metadata = pageMetadata({
  title: "Kingson Engineering’s website",
  description:
    "How VelaBuilt made the website for Kingson Engineering, a steelwork and fabrication business in Harare: real projects first, every service explained, and a clear list of what to send for a price.",
  path: PATH,
});

const QUESTIONS = [
  {
    name: "Can they handle a job like mine?",
    body: "Their own projects come first, big enough to see the welds, with short films from the sites in between. Nobody has to imagine what they do.",
  },
  {
    name: "Do they do this exact thing?",
    body: "Structural steel, roofing, laser cutting, fabrication and cranage each have a page, with the materials they work in, the specifications, and answers to what people ask.",
  },
  {
    name: "What do I need to send?",
    body: "A plain list of the drawings, dimensions and material details that go into a price. It also says what to do if you don’t have drawings yet, because plenty of people don’t.",
  },
  {
    name: "How do I reach them?",
    body: "Call, WhatsApp, email, or an inquiry form that already knows which service you were reading about.",
  },
];

export default function KingsonPage() {
  return (
    <>
      <PageHead
        sign={project.sign}
        lines={2}
        title="Kingson Engineering"
        lede="Steelwork and fabrication, from Tynwald in Harare. They build things you can see from down the road. Their website had to look like it came from the same people."
        hour="sunset"
        from={1090}
        to={1130}
      >
        <a href={project.live} className="slab btn" data-main="">
          Visit the live site
        </a>
      </PageHead>

      <Ground hour="sunset" from={1130} to={1140} label="The website" id="site">
        <div className={`wrap ${css.shots}`}>
          <Image
            className={`slab ${css.photo}`}
            src="/work/kingson-engineering/desktop.webp"
            width={1600}
            height={1000}
            sizes="(max-width: 760px) 92vw, 66vw"
            alt="Kingson Engineering’s home page on a laptop: the words Steelwork. Fabricated here. over a steel frame going up, with buttons to ask for a quote or see projects."
          />
          <Image
            className={`slab ${css.photo}`}
            src="/work/kingson-engineering/mobile.webp"
            width={780}
            height={1328}
            sizes="(max-width: 760px) 58vw, 22vw"
            alt="The same page on a phone."
          />
        </div>
      </Ground>

      <Ground hour="afternoon" from={860} to={900} label="What a customer wants to know" id="questions">
        <div className={`wrap pad ${css.section}`}>
          <h2 className="t2">Four things a customer wants to know, in order</h2>
          <Points items={QUESTIONS} />
        </div>
      </Ground>

      <Ground hour="evening" from={1000} to={1040} label="On a phone, on a site" id="phones">
        <div className={`wrap pad ${css.unless}`}>
          <h2 className="t3">On a phone, on a building site</h2>
          <p className="t1">
            The pictures shrink to suit the screen. If a film can’t play, a still takes its place, and people who’ve asked for less motion
            get less motion.
          </p>
        </div>
      </Ground>

      <Ground hour="noon" from={760} to={800} label="Results" id="results">
        <div className={`wrap pad ${css.unless}`}>
          <h2 className="t3">And the results?</h2>
          <p className="lede">
            We haven’t measured any we could put our name to, so there are no numbers here. The site is live, and that’s the fairest way to
            judge it.
          </p>
        </div>
      </Ground>

      <Go text="Got work worth showing?" label="Talk about a website" href="/start?focus=website" />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: graph([
            breadcrumbSchema([
              { name: "Home", path: "/" },
              { name: "Our work", path: "/work" },
              { name: project.title, path: PATH },
            ]),
            {
              "@type": "CreativeWork",
              name: "Kingson Engineering website",
              url: absoluteUrl(PATH),
              sameAs: project.live,
              creator: { "@id": ORGANIZATION_ID },
              about: { "@type": "Organization", name: project.title, url: project.live },
            },
          ]),
        }}
      />
    </>
  );
}
