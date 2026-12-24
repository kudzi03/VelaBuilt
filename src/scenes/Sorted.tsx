"use client";

import { useEffect, useRef, useState } from "react";
import { seeded } from "@/blocks/alphabet";
import { drawPeople, makePerson, walkTo, type Person } from "@/blocks/people";
import { calm, tick, untick } from "@/blocks/ticker";
import { Ground } from "@/day/Ground";
import { HOURS, sunAt } from "@/day/light";
import { More } from "@/day/More";
import { markTried, useNamed } from "@/day/store";
import css from "./Sorted.module.css";

const STAGES = ["New", "Quoted", "Booked", "Done"] as const;

/** Twelve people, what they want (an index into the trade’s jobs) and where things stand. */
const PEOPLE: readonly { who: string; stage: 0 | 1 | 2 | 3; job: number; note: string; next: string }[] = [
  { who: "Ines", stage: 0, job: 0, note: "Asked at 7:52 this morning.", next: "Reply before you close" },
  { who: "Tariq", stage: 0, job: 3, note: "Called twice today.", next: "Call back now" },
  { who: "Grace", stage: 0, job: 5, note: "Wrote last night.", next: "Reply today" },
  { who: "Owen", stage: 1, job: 1, note: "Quote sent Monday. No answer yet.", next: "Reminder goes out tomorrow" },
  { who: "Lindiwe", stage: 1, job: 4, note: "Quote sent yesterday.", next: "Leave it until Thursday" },
  { who: "Paul", stage: 1, job: 2, note: "Asked for a smaller version.", next: "Send the new price" },
  { who: "Noor", stage: 1, job: 0, note: "Said yes on the phone.", next: "Agree a date" },
  { who: "Felix", stage: 2, job: 5, note: "Booked for Thursday, 8:30.", next: "Confirm the time" },
  { who: "Rosa", stage: 2, job: 2, note: "Booked for Friday. Has a dog.", next: "Nothing. All set" },
  { who: "Dev", stage: 2, job: 3, note: "Moved to next week.", next: "Check the new date suits" },
  { who: "Hana", stage: 3, job: 1, note: "Finished on Friday.", next: "Send the invoice" },
  { who: "Carl", stage: 3, job: 4, note: "Paid this morning.", next: "Ask how it went" },
];

const JOBS: Record<string, readonly string[]> = {
  roofing: ["a leaking roof", "a garage roof", "new gutters", "loose tiles", "a flat roof", "a skylight"],
  clinic: ["a sore back", "a knee", "six visits", "a shoulder", "an ankle", "a stiff neck"],
  training: ["first aid for 20", "fire safety", "working at height", "a refresher", "first aid for 8", "a site induction"],
  welding: ["a sliding gate", "a staircase", "a balcony rail", "window bars", "a steel frame", "a garden gate"],
  restaurant: ["a table for 8", "an office party", "a birthday dinner", "a table for 14", "a wedding lunch", "a table for 2"],
};

class Field {
  private readonly ctx: CanvasRenderingContext2D | null;
  private readonly crowd: Person[];
  private readonly rand = seeded("evening");
  private readonly loose: [number, number][];
  private readonly ro: ResizeObserver;
  private inOrder = false;
  private placed = false;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly spots: () => HTMLElement[],
  ) {
    this.ctx = canvas.getContext("2d");
    this.crowd = PEOPLE.map(() => makePerson(this.rand, 1, { heading: this.rand() * 6.28 }));
    // Scattered, but nobody on top of anybody else.
    this.loose = PEOPLE.map((_, i) => [((i % 4) + 0.22 + this.rand() * 0.56) / 4, (Math.floor(i / 4) + 0.3 + this.rand() * 0.45) / 3]);
    this.ro = new ResizeObserver(() => {
      this.placed = false;
      this.wake();
    });
    this.ro.observe(canvas);
  }

  /** Where a loose person stands, for the button that belongs to them. */
  spot = (i: number) => this.loose[i]!;

  order(on: boolean) {
    this.inOrder = on;
    this.wake();
  }

  wake = () => tick(this.frame);

  private frame = (dt: number): boolean => {
    const { canvas, ctx } = this;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!ctx || !w) return false;
    const dpr = Math.min(2, devicePixelRatio || 1);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const tall = w < 760 ? 36 : 54;
    const base = canvas.getBoundingClientRect();
    const spots = this.spots();
    let busy = false;
    this.crowd.forEach((p, i) => {
      let [x, y] = [this.loose[i]![0] * w, this.loose[i]![1] * h];
      const s = spots[i];
      if (this.inOrder && s) {
        const r = s.getBoundingClientRect();
        [x, y] = [r.left - base.left + 24, r.top - base.top + r.height / 2];
      }
      p.tall = tall;
      p.speed = w * 0.42;
      if (!this.placed || calm()) [p.x, p.y, p.speed] = [x, y, 0];
      else if (walkTo(p, x, y, dt)) p.speed = 0;
      else busy = true;
    });
    this.placed = true;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    drawPeople(ctx, this.crowd, { light: sunAt(1072), shade: HOURS.evening.shade, cam: [w / 2, h * 1.1, Math.max(w, h) * 1.2] });
    return busy;
  };

  dispose() {
    this.ro.disconnect();
    untick(this.frame);
  }
}

export function Sorted() {
  const { trade } = useNamed();
  const jobs = JOBS[trade.id] ?? JOBS.roofing!;
  const [order, setOrder] = useState(false);
  const [open, setOpen] = useState<number | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const field = useRef<Field | null>(null);

  useEffect(() => {
    if (!canvas.current) return;
    const f = new Field(canvas.current, () => {
      const all = [...(list.current?.querySelectorAll<HTMLElement>("[data-i]") ?? [])];
      return PEOPLE.map((_, i) => all.find((b) => b.dataset.i === String(i))!);
    });
    field.current = f;
    f.wake();
    return () => f.dispose();
  }, []);

  useEffect(() => field.current?.order(order), [order]);

  const person = open === null ? null : PEOPLE[open]!;

  return (
    <Ground hour="evening" from={1035} to={1110} label="Keep track" id="keep-track">
      <div className={`wrap ${css.head}`}>
        <h2 className="t2">Who are all these people?</h2>
        <p className="lede measure">
          Customers, mostly. Some are waiting for a price. Some have paid. One has called twice since lunch. Right now, the only
          list is in your head.
        </p>
      </div>

      <div className={css.field} data-order={order || undefined} data-demo="keep-track">
        <canvas ref={canvas} aria-hidden="true" />
        <div ref={list} className={css.stages} aria-hidden={!order} inert={!order}>
          {STAGES.map((s, n) => (
            <section key={s} aria-labelledby={`stage-${n}`}>
              <h3 id={`stage-${n}`} className="t3">
                {s}
              </h3>
              <ul className={css.names}>
                {PEOPLE.map(
                  (p, i) =>
                    p.stage === n && (
                      <li key={p.who}>
                        <button type="button" data-i={i} aria-pressed={open === i} onClick={() => setOpen(open === i ? null : i)}>
                          {p.who}
                        </button>
                      </li>
                    ),
                )}
              </ul>
            </section>
          ))}
        </div>
      </div>

      <div className={`wrap ${css.under}`}>
        <div className={css.press} data-demo="keep-track">
          <button
            type="button"
            className="slab btn"
            data-main=""
            onClick={() => {
              setOrder(!order);
              setOpen(null);
              markTried("systems");
            }}
          >
            {order ? "Back to how it was" : "Put them in order"}
          </button>
          <p className="small">These people are made up. The feeling isn’t.</p>
        </div>

        <div className={css.card} role="status">
          {person ? (
            <div className={`slab ${css.record}`}>
              <p className="t3">
                {person.who}, {jobs[person.job]}
              </p>
              <p>{person.note}</p>
              <p className={css.todo}>Next: {person.next}</p>
            </div>
          ) : (
            <p className="t3">{order ? "That’s better. Press a name to see where things stand." : ""}</p>
          )}
        </div>

        <div className={css.words}>
          <p>
            One list: who asked, what you quoted, who’s booked and who hasn’t paid. We set it up around the way you already work. If
            the software you have can do it, we’ll use that.
          </p>
          <More href="/business-systems">How keeping track works</More>
        </div>
      </div>
    </Ground>
  );
}
