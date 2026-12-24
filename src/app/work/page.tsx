import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Go } from "@/components/site/Page";
import { works } from "@/content/work";
import { Ground } from "@/day/Ground";
import { Plot } from "@/day/Plot";
import { breadcrumbSchema, graph } from "@/lib/schema";
import { absoluteUrl, pageMetadata } from "@/lib/seo";
import { Film } from "./Film";
import css from "./page.module.css";

export const metadata: Metadata = pageMetadata({
  title: "Our work",
  description:
    "Websites VelaBuilt has made for Kingson Engineering and Cardio Life, both live to visit, plus a restaurant we invented and a 30-second film of our own.",
  path: "/work",
});

const [kingson, cardio, ember, dot] = works as readonly [
  (typeof works)[number],
  (typeof works)[number],
  (typeof works)[number],
  (typeof works)[number],
];

export default function WorkPage() {
  return (
    <>
      <Ground hour="noon" from={700} to={740} label="Our work" id="top">
        <div className={`wrap ${css.head}`}>
          <h1 className="t2">Our work</h1>
          <p className="lede">
            The first two are real businesses, and their sites are live. Open them on your phone and be as picky as you like. The other
            two we made for ourselves.
          </p>
        </div>
      </Ground>

      <Ground hour="sunset" from={1090} to={1130} label="Kingson Engineering" id="kingson-engineering">
        <article className={css.one}>
          <Plot className={css.name} sign={kingson.sign} hour="sunset" from={1090} to={1130} height={0.36} wide={[1160, 330]} tall={[350, 170]} lines={2} />
          <div className={`wrap ${css.big}`}>
            <Link href={kingson.href} aria-label="How we made the Kingson Engineering website">
              <Image
                className="slab"
                src="/work/kingson-engineering/desktop.webp"
                width={1600}
                height={1000}
                sizes="(max-width: 760px) 92vw, 62vw"
                alt="Kingson Engineering’s home page: the words Steelwork. Fabricated here. over a steel frame going up on site."
                priority
              />
            </Link>
            <div className={css.words}>
              <h2 className="t3">{kingson.title}</h2>
              <p className={css.label}>{kingson.label}</p>
              <p>{kingson.what}</p>
              <p className={css.links}>
                <Link href={kingson.href}>How we made it</Link>
                <a href={kingson.live}>Visit the live site</a>
              </p>
            </div>
          </div>
        </article>
      </Ground>

      <Ground hour="late" from={640} to={690} label="Cardio Life" id="cardio-life">
        <article className={css.one}>
          <Plot className={css.name} sign={cardio.sign} hour="late" from={640} to={690} height={0.36} wide={[1160, 230]} tall={[350, 170]} lines={2} />
          <div className={`wrap ${css.big} ${css.flip}`}>
            <div className={css.words}>
              <h2 className="t3">{cardio.title}</h2>
              <p className={css.label}>{cardio.label}</p>
              <p>{cardio.what}</p>
              <p className={css.links}>
                <Link href={cardio.href}>How we made it</Link>
                <a href={cardio.live}>Visit the live site</a>
              </p>
            </div>
            <Link href={cardio.href} aria-label="How we made the Cardio Life website">
              <Image
                className="slab"
                src="/work/cardio-life/desktop.webp"
                width={1600}
                height={1000}
                sizes="(max-width: 760px) 92vw, 62vw"
                alt="Cardio Life’s home page: a first aid session beside a panel showing its accreditation."
              />
            </Link>
          </div>
        </article>
      </Ground>

      <Ground hour="night" from={1274} to={1300} label="Ember & Grain" id="ember-and-grain">
        <article className={css.one}>
          <Plot className={css.name} sign={ember.sign} hour="night" from={1274} to={1274} height={0.34} wide={[1160, 250]} tall={[350, 170]} lines={2} />
          <div className={`wrap ${css.big}`}>
            <Link href={ember.href} aria-label="Walk into Ember & Grain">
              <Image
                className="slab"
                src="/demo/ember/interior.webp"
                width={1536}
                height={1024}
                sizes="(max-width: 760px) 92vw, 62vw"
                alt="The dining room of an invented restaurant, lit low, with the tables set."
              />
            </Link>
            <div className={css.words}>
              <h2 className="t3">{ember.title}</h2>
              <p className={css.label}>{ember.label}.</p>
              <p>{ember.what}</p>
              <p className={css.links}>
                <Link href={ember.href}>Walk in</Link>
              </p>
            </div>
          </div>
        </article>
      </Ground>

      <Ground hour="midnight" from={1430} to={1440} label="The Dot" id="the-dot">
        <article className={`wrap ${css.film}`}>
          <Film />
          <div className={css.words}>
            <h2 className="t2">{dot.title}</h2>
            <p className="lede">{dot.label}.</p>
            <p>{dot.what} We wrote it, designed it and animated it to see how much of that story fits in half a minute.</p>
            <p className="small">It has sound, so mind who’s next to you.</p>
            <details className="ask">
              <summary>Read the film instead</summary>
              <p>
                A small gold ball bounces through the dark. The words say: This dot wants to give you money. It called. You were
                busy. So it called someone else. Ka-ching.
              </p>
              <p>
                Hundreds more balls rain down through more words: Missed calls. Late replies. Forgotten quotes. Then they stop in
                mid-air. VelaBuilt catches them.
              </p>
              <p>
                The screen turns white. Now it gets an answer. A follow-up. A booking. The balls drop into a board and spell it out:
                Now you’re busy. The good kind. It ends on our name, and: Don’t miss the next one. Talk to us, velabuilt.com.
              </p>
            </details>
          </div>
        </article>
      </Ground>

      <Go text="There’s room for one more name up here." />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: graph([
            breadcrumbSchema([
              { name: "Home", path: "/" },
              { name: "Our work", path: "/work" },
            ]),
            {
              "@type": "ItemList",
              itemListElement: works
                .filter((w) => w.kind === "client")
                .map((w, i) => ({ "@type": "ListItem", position: i + 1, name: w.title, url: absoluteUrl(w.href) })),
            },
          ]),
        }}
      />
    </>
  );
}
