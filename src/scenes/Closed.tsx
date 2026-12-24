"use client";

import { useState } from "react";
import { Ground } from "@/day/Ground";
import { More } from "@/day/More";
import { Plot } from "@/day/Plot";
import { markTried, useNamed } from "@/day/store";
import css from "./Closed.module.css";

const UNKNOWN = "I don’t have that, so I won’t guess. Leave a number or an email and someone will reply in the morning.";

export function Closed() {
  const { sign, name, isOwn, trade } = useNamed();
  // The answer is kept as it was given. Changing the switch changes the next one.
  const [asked, setAsked] = useState<{ trade: string; list: readonly { id: number; ask: string; say: string }[] }>({ trade: trade.id, list: [] });
  const [open, setOpen] = useState(true);
  const list = asked.trade === trade.id ? asked.list : [];
  const facts = [open ? trade.facts.switch.open : trade.facts.switch.closed, ...trade.facts.rest];
  const shown = list.slice(-2);

  return (
    <Ground hour="night" from={1274} to={1310} label="After hours" id="after-hours">
      <Plot className={css.sign} sign={sign} hour="night" from={1274} to={1274} height={0.32} wide={[1160, 300]} tall={[350, 240]} />
      <div className={`wrap ${css.grid}`}>
        <div className={css.words}>
          <h2 className="t2">You’re closed. Your website isn’t.</h2>
          <p className="lede">
            It’s 9:14 pm and somebody’s on the couch with a question. The assistant answers from what you’ve told it. Ask it
            something, flip the switch, then ask again.
          </p>
          <div className={css.told}>
            <h3 className="t3">What {name} has told it</h3>
            <ul>
              <li className={css.day}>
                <label className={css.switch}>
                  <input type="checkbox" role="switch" checked={open} onChange={(e) => setOpen(e.target.checked)} />
                  <i aria-hidden="true" />
                  <b>{trade.facts.switch.label}</b>
                </label>
                <span>{facts[0]}</span>
              </li>
              {trade.facts.rest.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className={`slab ${css.chat}`} data-demo="chat">
          <p className={css.top}>
            <b>{name}</b> AI assistant. A sample chat{isOwn ? "" : " for a business we made up"}.
          </p>
          <div className={css.log} role="log" aria-live="polite">
            <p className={css.it}>Hi! We’re closed until morning, but I can answer most things. What do you need?</p>
            {shown.map((q) => (
              <div key={q.id}>
                <p className={css.them}>{q.ask}</p>
                <p className={css.it}>{q.say}</p>
              </div>
            ))}
          </div>
          <div className={css.asks}>
            {trade.questions.map((q) => (
              <button
                key={q.ask}
                type="button"
                className="chip"
                onClick={() => {
                  const say = q.fact === null ? UNKNOWN : facts[q.fact]!;
                  setAsked({ trade: trade.id, list: [...list, { id: (list.at(-1)?.id ?? 0) + 1, ask: q.ask, say }] });
                  markTried("ai");
                }}
              >
                {q.ask}
              </button>
            ))}
          </div>
        </div>
      </div>
      <More href="/ai-systems" className={`wrap ${css.link}`}>
        How it knows what to say, and when to stop
      </More>
    </Ground>
  );
}
