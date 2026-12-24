"use client";

import { useState } from "react";
import { Ground } from "@/day/Ground";
import { More } from "@/day/More";
import { markTried, useNamed } from "@/day/store";
import css from "./Chase.module.css";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun", "Mon", "Tue", "Wed"] as const;
const LONG = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday", "Monday again", "Tuesday", "Wednesday"] as const;

const QUOTE = 0;
const FIRST = 2;
const SECOND = 5;
const REPLY = 7;
const NEVER = 9;

export function Chase() {
  const { name, isOwn, trade } = useNamed();
  const { who, job } = trade.quote;
  const [day, setDay] = useState(0);
  const last = day === DAYS.length - 1;

  const kinds: Record<number, string> = { [QUOTE]: "quote", [FIRST]: "sent", [SECOND]: "sent", [REPLY]: "reply", [NEVER]: "never" };

  const alone =
    day === QUOTE
      ? `You send ${who} a quote for the ${job}.`
      : day < FIRST
        ? "No answer yet. It’s early."
        : day < REPLY
          ? "Still no answer. You’ve been meaning to call."
          : day === REPLY
            ? "You find the quote under a coffee cup."
            : "It’s awkward to call now. The quote goes in the drawer.";

  const ours: { from?: string; text: string } =
    day === QUOTE
      ? { text: `You send ${who} a quote for the ${job}. That’s your last job here.` }
      : day < FIRST
        ? { text: "Nothing goes out. Nobody likes being chased after one day." }
        : day < SECOND
          ? { from: name, text: `Hi ${who}, it’s ${name}. Any questions about the ${job} quote? Happy to talk it through.` }
          : day < REPLY
            ? { from: name, text: `Hello ${who}. If you’d still like the ${job}, tell me which week suits you and I’ll hold it.` }
            : day < NEVER
              ? { from: who, text: "Sorry, crazy week! Yes, let’s go ahead. Can you start on the 12th?" }
              : { text: `There was one more message for today. It was never sent, because ${who} had already replied.` };

  return (
    <Ground hour="afternoon" from={900} to={980} label="Follow up" id="follow-up">
      <div className={`wrap pad ${css.grid}`}>
        <h2 className={`t2 ${css.title}`}>The quote went out Monday. It’s been quiet since.</h2>

        <div className={css.week} data-demo="follow-up">
          <div className={css.lanes}>
            <section aria-labelledby="lane-a">
              <h3 id="lane-a" className="t3">
                Left alone
              </h3>
              <Days day={day} kinds={{ [QUOTE]: "quote" }} />
              <p className={css.now}>{alone}</p>
            </section>
            <section aria-labelledby="lane-b">
              <h3 id="lane-b" className="t3">
                Followed up for you
              </h3>
              <Days day={day} kinds={kinds} />
              <p className={css.now} data-from={ours.from === who ? "them" : ours.from ? "you" : undefined}>
                {ours.from && <b>{ours.from}</b>}
                {ours.text}
              </p>
            </section>
          </div>

          <div className={css.turn}>
            <button
              type="button"
              className="slab btn"
              data-main=""
              onClick={() => {
                setDay(last ? 0 : day + 1);
                markTried("follow-up");
              }}
            >
              {last ? "Back to Monday" : "Next day"}
            </button>
            <p className="t3" aria-hidden="true">
              {LONG[day]}
            </p>
            <p role="status" className="sr">
              {day > 0 && `${LONG[day]}. Left alone: ${alone} Followed up: ${ours.from ? `${ours.from} writes: ` : ""}${ours.text}`}
            </p>
          </div>
        </div>

        <div className={`measure ${css.end}`}>
          <p>
            Not everyone says yes. Everyone gets asked. The messages are yours, you approve every word, and they stop the moment
            somebody answers. {isOwn ? "This" : "This business, this"} customer and this week are made up.
          </p>
          <More href="/lead-follow-up-systems">How follow-up works</More>
        </div>
      </div>
    </Ground>
  );
}

function Days({ day, kinds }: { day: number; kinds: Record<number, string> }) {
  return (
    <ol className={css.days} aria-hidden="true">
      {DAYS.map((d, i) => (
        <li
          key={i}
          className={i <= day && ["quote", "sent", "reply"].includes(kinds[i] ?? "") ? "slab" : undefined}
          data-now={i === day || undefined}
          data-kind={i <= day ? (kinds[i] ?? "none") : undefined}
        >
          <span>{d.slice(0, 1)}</span>
        </li>
      ))}
    </ol>
  );
}
