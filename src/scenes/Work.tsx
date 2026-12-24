"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useRef, useState, type CSSProperties } from "react";
import type { StageController } from "@/blocks/controller";
import { works, type Work as Item } from "@/content/work";
import { Ground } from "@/day/Ground";
import { hourVars } from "@/day/light";
import { Plot } from "@/day/Plot";
import { useNamed } from "@/day/store";
import css from "./Work.module.css";

const find = (slug: string) => works.find((w) => w.slug === slug) as Item;

function Facts({ item, children }: { item: Item; children: React.ReactNode }) {
  return (
    <div className={css.facts}>
      <h3 className="t3">{item.title}</h3>
      <p className={css.label}>{item.label}</p>
      <p>{item.what}</p>
      <p className={css.links}>{children}</p>
    </div>
  );
}

export function Work() {
  const kingson = find("kingson-engineering");
  const cardio = find("cardio-life");
  const ember = find("ember-and-grain");
  const dot = find("the-dot");

  return (
    <Ground hour="noon" from={720} to={800} label="Our work" id="work" className={css.work}>
      <div className={`wrap ${css.head}`}>
        <h2 className="t2">Names already up.</h2>
        <p className="lede measure">Two clients, one idea and one film of our own. The client sites are live, so go and judge them yourself.</p>
      </div>

      <article className={`wrap ${css.row}`}>
        <Link href={kingson.href} className={css.shot} aria-label="Read about the Kingson Engineering website">
          <Image
            className="slab"
            src="/work/kingson-engineering/desktop.webp"
            width={1600}
            height={1000}
            sizes="(max-width: 760px) 92vw, 54vw"
            alt="Kingson Engineering’s home page: the words Steelwork. Fabricated here. over a steel frame going up on site."
          />
        </Link>
        <div className={css.side}>
          <Plot className={css.name} sign={kingson.sign} hour="noon" from={690} to={740} height={0.36} lines={2} align="left" wide={[520, 210]} />
          <Facts item={kingson}>
            <Link href={kingson.href}>How we made it</Link>
            <a href={kingson.live}>Visit the live site</a>
          </Facts>
        </div>
      </article>

      <article className={`wrap ${css.row} ${css.flip}`}>
        <Link href={cardio.href} className={css.pair} aria-label="Read about the Cardio Life website">
          <Image
            className="slab"
            src="/work/cardio-life/desktop.webp"
            width={1600}
            height={1000}
            sizes="(max-width: 760px) 70vw, 42vw"
            alt="Cardio Life’s home page: a headline about training from a provider you can verify, with an accreditation record beside it."
          />
          <Image className="slab" src="/work/cardio-life/mobile.webp" width={780} height={1328} sizes="(max-width: 760px) 30vw, 15vw" alt="" />
        </Link>
        <div className={css.side}>
          <Plot className={css.name} sign={cardio.sign} hour="noon" from={740} to={790} height={0.36} lines={2} align="left" wide={[520, 210]} />
          <Facts item={cardio}>
            <Link href={cardio.href}>How we made it</Link>
            <a href={cardio.live}>Visit the live site</a>
          </Facts>
        </div>
      </article>

      <div className={css.two}>
        <Link href={ember.href} className={css.patch} style={hourVars("night", 1274) as CSSProperties}>
          <Plot className={css.after} sign={ember.sign} hour="night" from={1274} to={1274} height={0.34} lines={2} wide={[560, 250]} />
          <span className={css.cap}>
            <b>{ember.title}</b> {ember.label}. <u>Walk in</u>
          </span>
        </Link>
        <Link href={dot.href} className={css.patch} style={hourVars("midnight", 1439) as CSSProperties}>
          <Plot className={css.after} sign={dot.sign} hour="midnight" from={1439} to={1439} height={0.34} lines={2} wide={[560, 250]} />
          <span className={css.cap}>
            <b>{dot.title}</b> {dot.label}: {dot.what.charAt(0).toLowerCase() + dot.what.slice(1)} <u>Watch it</u>
          </span>
        </Link>
      </div>

      <Yours />
    </Ground>
  );
}

/** The button they pressed is gone, so the keyboard moves to what replaced it. */
const takeFocus = (el: HTMLAnchorElement | null) => el?.focus({ preventScroll: true });

/** An empty plot with the visitor’s name marked out on it. Never the example’s: these are real clients. */
function Yours() {
  const { sign, name, isOwn } = useNamed();
  const [up, setUp] = useState(false);
  const stage = useRef<StageController | null>(null);
  const early = useRef(false);
  const ready = useCallback((c: StageController) => {
    stage.current = c;
    if (early.current) c.build(true);
    return () => {
      stage.current = null;
    };
  }, []);

  return (
    <div className={css.yours}>
      <Plot
        className={up ? css.empty : `${css.empty} ${css.marked}`}
        sign={isOwn ? sign : "YOUR NAME HERE"}
        hour="noon"
        from={800}
        to={850}
        height={0.4}
        build
        lines={2}
        wide={[1160, 300]}
        tall={[350, 220]}
        onReady={ready}
      />
      <div className={`wrap ${css.next}`}>
        <p className="t3" id="yours-says">
          {up ? "Looks good there." : isOwn ? `There’s room here for ${name}.` : "There’s room here for you."}
        </p>
        {up ? (
          <Link ref={takeFocus} href="/start" className="slab btn" data-main="" aria-describedby="yours-says">
            Start a project
          </Link>
        ) : (
          <button
            type="button"
            className="slab btn"
            onClick={() => {
              if (stage.current) stage.current.build(true);
              else early.current = true;
              setUp(true);
            }}
          >
            Put it up
          </button>
        )}
      </div>
    </div>
  );
}
