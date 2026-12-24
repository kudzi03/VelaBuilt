"use client";

import { useState } from "react";
import { Ground } from "@/day/Ground";
import { More } from "@/day/More";
import { Plot } from "@/day/Plot";
import { markTried, useNamed } from "@/day/store";
import css from "./Closed.module.css";

export function Closed() {
  const { sign, name, trade } = useNamed();
  const [asked, setAsked] = useState<{ trade: string; list: readonly number[] }>({ trade: trade.id, list: [] });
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
            It’s 9:14 pm and somebody’s on the couch with a question. It only answers from what you’ve told it. Flip the switch,
            then ask again.
          </p>
          <div className={css.told}>
            <h3 className="t3">What {name} has told it</h3>
            <ul>
              <li>
                <label className={css.switch}>
                  <input type="checkbox" role="switch" checked={open} onChange={(e) => setOpen(e.target.checked)} />
                  <i aria-hidden="true" />
                  <span>{facts[0]}</span>
                </label>
              </li>
              {trade.facts.rest.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className={`slab ${css.chat}`} data-demo="chat">
          <p className={css.top}>
            <b>{name}</b> Assistant. A sample chat.
          </p>
          <div className={css.log} role="log" aria-live="polite">
            <p className={css.it}>Hi! We’re closed until morning, but I can answer most things. What do you need?</p>
            {shown.map((i) => {
              const q = trade.questions[i]!;
              return (
                <div key={i}>
                  <p className={css.them}>{q.ask}</p>
                  {q.fact === null ? (
                    <p className={css.it}>
                      I don’t have that, so I won’t guess. I’ve passed your question on, and someone will reply in the morning.
                    </p>
                  ) : (
                    <p className={css.it}>{facts[q.fact]}</p>
                  )}
                </div>
              );
            })}
          </div>
          <div className={css.asks}>
            {trade.questions.map((q, i) => (
              <button
                key={q.ask}
                type="button"
                className="chip"
                onClick={() => {
                  setAsked({ trade: trade.id, list: [...list.filter((k) => k !== i), i] });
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
