"use client";

import Link from "next/link";
import { useCallback, useRef } from "react";
import type { StageController } from "@/blocks/controller";
import { Crowd } from "@/day/crowd";
import { Ground } from "@/day/Ground";
import { HOURS } from "@/day/light";
import { Painted } from "@/day/Painted";
import { setOwn, setTrade, useNamed, useVisit } from "@/day/store";
import { TRADE_LIST } from "@/day/trades";
import { useStage } from "@/day/useStage";
import css from "./Hero.module.css";

export function Hero() {
  const visit = useVisit();
  const { sign, name, isOwn, trade } = useNamed();
  const people = useRef<HTMLCanvasElement>(null);
  const words = useRef<HTMLDivElement>(null);

  const ready = useCallback((c: StageController) => {
    if (!people.current) return;
    const small = innerWidth < 760;
    const crowd = new Crowd(people.current, c, HOURS.sunrise.shade, {
      max: small ? 7 : 14,
      tall: small ? 24 : 34,
      floor: () => {
        const el = words.current;
        return el ? el.offsetTop + parseFloat(getComputedStyle(el).paddingTop) * 0.76 : 0;
      },
    });
    crowd.start();
    // People walk past until there is something to walk toward.
    const t = setTimeout(() => {
      c.build();
      crowd.pull = 0.55;
    }, 700);
    return () => {
      clearTimeout(t);
      crowd.dispose();
    };
  }, []);

  const { root, box, canvas } = useStage(sign, { hour: "sunrise", from: 425, to: 620, height: 0.34, build: true }, ready);

  return (
    <Ground hour="sunrise" from={430} to={500} label="Open up" id="top">
      <div ref={root} className={`plot ${css.plot}`}>
        <canvas ref={canvas} aria-hidden="true" />
        <canvas ref={people} aria-hidden="true" className={css.people} />
        <div ref={box} className={css.box}>
          <Painted sign={sign} wide={[1160, 370]} tall={[350, 330]} />
        </div>
        <div ref={words} className={css.words}>
          <div>
            <h1 className="t1">We build the website, answer the calls and chase the quotes. You do the work.</h1>
            <p className={`lede ${css.sub}`}>
              VelaBuilt makes websites for service businesses, then adds the tools that reply, follow up and keep track, so
              customers don’t get lost while you’re busy.
            </p>
            <p className={`more ${css.next}`}>
              <Link href="/start" className="slab btn" data-main="">
                Start a project
              </Link>
              <Link href="/work">See our work</Link>
            </p>
          </div>
          <form className={css.try} onSubmit={(e) => e.preventDefault()} data-demo="your-name">
            <label className="field">
              <span>Your business name</span>
              <input
                className="well"
                type="text"
                name="organization"
                autoComplete="organization"
                autoCapitalize="words"
                enterKeyHint="done"
                spellCheck={false}
                maxLength={48}
                placeholder={trade.name}
                value={visit.own}
                onChange={(e) => setOwn(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
              />
            </label>
            <p className="small" role="status">
              {isOwn
                ? `${name} is up. Keep scrolling and we’ll run a day of it.`
                : "The one up there is made up. Type yours and we’ll put it up instead."}
            </p>
            <fieldset>
              <legend className="legend">What do you do? Closest is fine.</legend>
              <div className="chips">
                {TRADE_LIST.map((t) => (
                  <label key={t.id} className="chip">
                    <input type="radio" name="trade" value={t.id} checked={visit.trade === t.id} onChange={() => setTrade(t.id)} />
                    <span>{t.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          </form>
        </div>
      </div>
    </Ground>
  );
}
