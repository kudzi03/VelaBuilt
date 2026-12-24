import type { Metadata } from "next";
import Image from "next/image";
import { Go, PageHead, Steps } from "@/components/site/Page";
import css from "@/components/site/Page.module.css";
import { works } from "@/content/work";
import { Ground } from "@/day/Ground";
import { ORGANIZATION_ID, breadcrumbSchema, graph } from "@/lib/schema";
import { absoluteUrl, pageMetadata } from "@/lib/seo";

const PATH = "/work/cardio-life";
const project = works.find((w) => w.href === PATH)!;

export const metadata: Metadata = pageMetadata({
  title: "Cardio Life’s website",
  description:
    "How VelaBuilt made the website for Cardio Life, a first aid, fire and safety training provider in Botswana: the accreditation up front, the courses in plain words, and a short way to a quote.",
  path: PATH,
});

const HURDLES = [
  {
    name: "Which course do we need?",
    body: "The courses are listed in plain words, so an HR manager can work out which ones their company has to run without calling to ask.",
  },
  {
    name: "Are these people really accredited?",
    body: "Anyone can say so. The page opens with it: accredited by the Botswana Qualifications Authority, with courses approved by the Human Resource Development Council (HRDC). On a laptop, the registration number and expiry date sit beside the headline, so the buyer can check.",
  },
  {
    name: "What will it cost for my team?",
    body: "Choose the courses, ask for a quote for the whole team, done. No string of emails just to agree what’s being asked for.",
  },
];

export default function CardioLifePage() {
  return (
    <>
      <PageHead
        sign={project.sign}
        title="Cardio Life"
        lede="First aid, fire fighting, and occupational health and safety training for organizations across Botswana, at their place or yours. The person booking it has to prove they chose well."
        hour="late"
        from={640}
        to={700}
      >
        <a href={project.live} className="slab btn" data-main="">
          Visit the live site
        </a>
      </PageHead>

      <Ground hour="late" from={700} to={710} label="The website" id="site">
        <div className={`wrap ${css.shots}`}>
          <Image
            className={`slab ${css.photo}`}
            src="/work/cardio-life/desktop.webp"
            width={1600}
            height={1000}
            sizes="(max-width: 760px) 92vw, 66vw"
            alt="Cardio Life’s home page on a laptop. The headline reads: The training your company is required to run, from a provider you can verify. Beside it is a panel with the accreditation record."
          />
          <Image
            className={`slab ${css.photo}`}
            src="/work/cardio-life/mobile.webp"
            width={780}
            height={1328}
            sizes="(max-width: 760px) 58vw, 22vw"
            alt="The same page on a phone, with WhatsApp and call buttons fixed at the bottom."
          />
        </div>
      </Ground>

      <Ground hour="noon" from={740} to={780} label="Three things in the way" id="hurdles">
        <div className={`wrap pad ${css.section}`}>
          <h2 className="t2">Three things stood between a customer and a booking</h2>
          <Steps items={HURDLES} />
        </div>
      </Ground>

      <Ground hour="afternoon" from={880} to={920} label="The course list" id="detail">
        <div className={`wrap pad ${css.section}`}>
          <Image
            className={`slab ${css.photo}`}
            src="/work/cardio-life/detail.webp"
            width={1600}
            height={1000}
            sizes="92vw"
            alt="The course list on Cardio Life’s site: HRDC-approved courses with a way to ask for a quote for a team."
          />
          <p className="lede measure">
            We built this one before we were called VelaBuilt. We haven’t measured results we could stand behind, so there are none here. The
            site is live: look for a course and ask for a quote, the way their customers do.
          </p>
        </div>
      </Ground>

      <Go text="Do your customers have to trust you first?" label="Talk about a website" href="/start?focus=website" />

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
              name: "Cardio Life website",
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
