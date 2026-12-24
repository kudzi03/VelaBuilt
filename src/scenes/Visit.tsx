"use client";

import { useState } from "react";
import { Ground } from "@/day/Ground";
import { More } from "@/day/More";
import { markTried, useNamed } from "@/day/store";
import css from "./Visit.module.css";

const THOUGHTS = ["What do you do?", "Do you come to me?", "Are you any good?", "How do I reach you?"] as const;
const SILENCE = ["It doesn’t say.", "It doesn’t say.", "“Quality you can trust.” Says who?", "There’s a form. Nobody knows who reads it."] as const;

/** What they find when they get there. */
export function Visit() {
  const { name, trade } = useNamed();
  const [good, setGood] = useState(false);
  const { page } = trade;
  const answers = [page.does, page.where, page.proof, `${page.action}. It’s the first button.`];

  return (
    <Ground hour="morning" from={560} to={620} label="Your website" id="website">
      <div className={`wrap ${css.visit}`} data-demo="website">
        <div className={css.ask}>
          <h2 className="t2">They open your website with four questions.</h2>
          <fieldset>
            <legend className="sr">Which website to show</legend>
            <div className="chips">
              <label className="chip">
                <input type="radio" name="site" checked={!good} onChange={() => setGood(false)} />
                <span>The usual website</span>
              </label>
              <label className="chip">
                <input
                  type="radio"
                  name="site"
                  checked={good}
                  onChange={() => {
                    setGood(true);
                    markTried("website");
                  }}
                />
                <span>One we’d build</span>
              </label>
            </div>
          </fieldset>
          <dl className={css.thoughts} data-good={good || undefined} aria-live="polite">
            {THOUGHTS.map((q, i) => (
              <div key={q}>
                <dt>{q}</dt>
                <dd>{good ? answers[i] : SILENCE[i]}</dd>
              </div>
            ))}
          </dl>
          <More href="/website-conversion-systems">How we make websites</More>
        </div>

        <figure className={css.phone}>
          <div className={`slab ${css.screen}`} data-good={good || undefined}>
            {good ? (
              <>
                <p className={css.site}>{name}</p>
                <p className={css.big}>{page.headline}</p>
                <p className={css.act}>{page.action}</p>
                <p>{page.does}</p>
                <p>{page.where}</p>
                <div className={css.proof}>
                  <i />
                  <i />
                  <p>{page.proof}</p>
                </div>
              </>
            ) : (
              <>
                <p className={css.site}>{name}</p>
                <p className={css.nav}>Home&ensp;About&ensp;Gallery&ensp;News&ensp;Contact</p>
                <div className={css.stock}>
                  <p>Photo of two strangers shaking hands</p>
                </div>
                <p className={css.meh}>Welcome to our website</p>
                <p>Your number one choice for quality, service and excellence. Your satisfaction is our priority.</p>
                <p className={css.read}>Read more</p>
              </>
            )}
          </div>
          <figcaption className="small">Both pages are made-up examples.</figcaption>
        </figure>
      </div>
    </Ground>
  );
}
