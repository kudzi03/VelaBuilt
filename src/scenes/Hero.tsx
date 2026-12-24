"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { StageController } from "@/blocks/controller";
import { Crowd } from "@/day/crowd";
import { Ground } from "@/day/Ground";
import { HOURS } from "@/day/light";
import { Painted } from "@/day/Painted";
import { setOwn, setTrade, useNamed, useVisit } from "@/day/store";
import { TRADE_LIST, type TradeId } from "@/day/trades";
import { useStage } from "@/day/useStage";
import css from "./Hero.module.css";

export function Hero() {
  const visit = useVisit();
  const { sign, name, isOwn, trade } = useNamed();
  const people = useRef<HTMLCanvasElement>(null);
  const words = useRef<HTMLDivElement>(null);
  const crowd = useRef<Crowd | null>(null);
  const [held, setHeld] = useState(false);
  const stopped = useRef(held);
  const [said, setSaid] = useState("");

  // Anything typed or picked while the page was still starting up counts.
  useEffect(() => {
    const el = words.current;
    const typed = el?.querySelector<HTMLInputElement>('[name="organization"]')?.value;
    if (typed) setOwn(typed);
    const picked = el?.querySelector<HTMLInputElement>('[name="trade"]:checked')?.value;
    if (picked) setTrade(picked as TradeId);
  }, []);

  const ready = useCallback((c: StageController) => {
    if (!people.current) return;
    const small = innerWidth < 760;
    const all = new Crowd(people.current, c, HOURS.sunrise.shade, {
      max: small ? 7 : 14,
      tall: small ? 24 : 34,
      floor: () => {
        const el = words.current;
        return el ? el.offsetTop + parseFloat(getComputedStyle(el).paddingTop) * 0.76 : 0;
      },
    });
    crowd.current = all;
    all.hold(stopped.current);
    // People walk past until there is something to walk toward.
    const t = setTimeout(() => {
      c.build();
      all.pull = 0.55;
    }, 700);
    return () => {
      clearTimeout(t);
      all.dispose();
      crowd.current = null;
    };
  }, []);

  const { root, box, canvas } = useStage(sign, { hour: "sunrise", from: 425, to: 620, height: 0.34, build: true, onDraw: () => crowd.current?.wake() }, ready);

  return (
    <Ground hour="sunrise" from={430} to={500} label="Open up" id="top">
      <div ref={root} className={`plot ${css.plot}`}>
        <canvas ref={canvas} aria-hidden="true" />
        <canvas ref={people} aria-hidden="true" className={css.people} />
        <div ref={box} className={css.box}>
          <Painted sign={sign} wide={[1160, 370]} tall={[350, 240]} />
        </div>
        <div ref={words} className={css.words}>
          <button
            type="button"
            className={css.hold}
            aria-pressed={held}
            aria-label="Stop the people walking"
            onClick={() => {
              stopped.current = !held;
              setHeld(!held);
              crowd.current?.hold(!held);
            }}
          >
            <i aria-hidden="true" />
          </button>
          <div>
            <p className={`small ${css.eg}`} data-gone={isOwn || undefined}>
              A made-up name. Type yours below.
            </p>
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
          {/* Not a form: sending one would put the name in the address bar. */}
          <div className={css.try} data-demo="your-name">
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
                onBlur={() => setSaid(isOwn ? `${name} is up on the page.` : "")}
              />
            </label>
            {/* Announced once, when they leave the field, not letter by letter. */}
            <p className="sr" role="status">
              {said}
            </p>
            <p className="small">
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
          </div>
        </div>
      </div>
    </Ground>
  );
}
