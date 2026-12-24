"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { seeded, type Layout } from "@/blocks/alphabet";
import type { StageController } from "@/blocks/controller";
import { drawPeople, makePerson, walkTo } from "@/blocks/people";
import { calm, tick, untick } from "@/blocks/ticker";
import { Ground } from "@/day/Ground";
import { HOURS, hex } from "@/day/light";
import { More } from "@/day/More";
import { Painted } from "@/day/Painted";
import { markTried, useNamed } from "@/day/store";
import { town } from "@/day/town";
import { useStage } from "@/day/useStage";
import css from "./Found.module.css";

/** What an ordinary roof looks like in this light. */
const GREY = [0.71, 0.73, 0.74] as const;

/** Someone in the street, looking at a phone, with a problem. */
class Search {
  /** 0 = lost among the others, 1 = easy to find. */
  found = 0;
  private at = 0;
  private readonly paint = document.createElement("canvas");
  private readonly person = makePerson(seeded("someone"), innerWidth < 760 ? 34 : 46, { prop: "bag", coat: "#C8412B", heading: 0.4 });
  private readonly ctx: CanvasRenderingContext2D | null;
  private w = 0;
  private placed = false;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    readonly c: StageController,
  ) {
    this.ctx = canvas.getContext("2d");
    this.paint.width = this.paint.height = 96;
    this.cover();
  }

  set(found: boolean) {
    this.found = found ? 1 : 0;
    this.wake();
  }

  /** A new name covers different ground. */
  renamed() {
    this.cover();
    this.wake();
  }

  wake = () => tick(this.frame);

  private home(): [number, number] {
    const { w } = this.c.stage;
    return [w * (w < 760 ? 0.74 : 0.36), this.street()];
  }
  private street() {
    const n = this.c.name;
    return n ? this.c.oy + n.y + n.h + (this.c.stage.h - this.c.oy - n.y - n.h) * 0.52 : 0;
  }
  private door(): [number, number] {
    const n = this.c.name!;
    return [this.c.ox + n.x + n.w * 0.3, this.c.oy + n.y + n.h + this.person.tall * 0.62];
  }

  private frame = (dt: number): boolean => {
    const { c, person: p } = this;
    if (!c.name || !c.stage.w) return false;
    if (c.stage.w !== this.w) {
      this.w = c.stage.w;
      this.placed = false;
      this.cover();
      c.invalidate();
    }
    const still = calm();
    let busy = false;

    const gap = this.found - this.at;
    if (Math.abs(gap) > 0.004) {
      this.at = still ? this.found : this.at + Math.sign(gap) * Math.min(Math.abs(gap), dt * 1.5);
      this.cover();
      c.refresh();
      busy = true;
    }
    const [x, y] = this.found ? this.door() : this.home();
    if (!this.placed || still) {
      [p.x, p.y] = [x, y];
      this.placed = true;
      p.speed = 0;
    } else {
      p.speed = p.tall * 1.5;
      if (walkTo(p, x, y, dt)) p.speed = 0;
      else busy = true;
    }
    this.draw();
    return busy;
  };

  /** The name’s own roofs: the same grey as everybody else, then yellow. */
  private cover() {
    const n = this.c.name;
    const x = this.paint.getContext("2d");
    if (n && x) {
      const { w, h } = this.c.stage;
      x.setTransform(1, 0, 0, 1, 0, 0);
      x.clearRect(0, 0, 96, 96);
      x.scale(96 / w, 96 / h);
      x.fillRect(this.c.ox + n.x - 12, this.c.oy + n.y - 12, n.w + 24, n.h + 24);
      this.c.stage.setPaint(this.paint);
    }
    const to = hex(HOURS.sunrise.ground);
    const mix = (i: 0 | 1 | 2) => GREY[i] + (to[i] - GREY[i]) * this.at;
    this.c.stage.state.paint = [mix(0), mix(1), mix(2)];
  }

  /** Buildings around the name, lower once it is easy to find. */
  around = (n: Layout, ox: number, oy: number, w: number, h: number) =>
    town(n, ox, oy, w, h).map((b) => ({ ...b, z: Math.min(1, b.z * (1.32 - this.at * 1.16)) }));

  draw() {
    const { ctx, c, canvas } = this;
    if (!ctx) return;
    if (!this.placed) return this.wake();
    const { w, h } = c.stage;
    const dpr = Math.min(1.75, devicePixelRatio || 1);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.scale(dpr, dpr);
    const cam = c.stage.state.cam;
    drawPeople(ctx, [this.person], {
      light: c.light,
      shade: HOURS.morning.shade,
      cam: [cam[0] * w, cam[1] * h, cam[2] * Math.max(w, h)],
      shaded: (x, y) => c.stage.shaded(x, y),
    });
  }

  dispose() {
    untick(this.frame);
  }
}

/** The street: one roof among many, until it isn’t. */
export function Found() {
  const { sign, isOwn, trade } = useNamed();
  const [found, setFound] = useState(false);
  const people = useRef<HTMLCanvasElement>(null);
  const search = useRef<Search | null>(null);
  // Pressed before the street has loaded still counts.
  const wanted = useRef(false);

  const ready = useCallback((c: StageController) => {
    if (!people.current) return;
    const s = new Search(people.current, c);
    search.current = s;
    c.refresh();
    s.set(wanted.current);
    return () => {
      s.dispose();
      search.current = null;
    };
  }, []);

  const { root, box, canvas } = useStage(
    sign,
    {
      hour: "morning",
      from: 478,
      to: 590,
      height: 0.42,
      cam: [0.5, 1.1, 1.35],
      around: (...a) => search.current?.around(...a) ?? town(...a),
      onDraw: () => search.current?.draw(),
    },
    ready,
  );

  useEffect(() => {
    search.current?.renamed();
  }, [sign]);

  return (
    <Ground hour="morning" from={500} to={620} label="Get found" id="found">
      <div className={`wrap ${css.head}`}>
        <h2 className="t2">At 8:20, someone nearby needs exactly what you do.</h2>
        <p className="lede measure">
          They don’t know your name yet. They know what’s wrong, they have a phone, and to them you’re one roof among many.
        </p>
      </div>

      <div ref={root} className={`plot ${css.town}`} data-demo="get-found" data-found={found || undefined}>
        <canvas ref={canvas} aria-hidden="true" />
        <canvas ref={people} aria-hidden="true" className={css.people} />
        <div ref={box} className={css.box}>
          <Painted sign={sign} wide={[620, 260]} tall={[250, 230]} />
        </div>
        <p className={`slab ${css.says}`}>
          <span className="sr">They search for </span>“{trade.search}”
        </p>
        <p className="sr" role="status">
          {found ? "The buildings around it drop back, the name turns yellow, and the person searching walks up to it." : ""}
        </p>
        <div className={css.press}>
          <button
            type="button"
            className="slab btn"
            onClick={() => {
              wanted.current = !found;
              search.current?.set(!found);
              setFound(!found);
              markTried("discoverability");
            }}
          >
            {found ? "Put the others back" : "Make us easy to find"}
          </button>
        </div>
      </div>

      <div className={`wrap ${css.takes}`}>
        <p className="measure">
          What that takes: a page for each thing you do and each place you do it, details that match everywhere, and nothing
          broken in the way. Nobody can promise you first place on Google, us included. We fix what’s stopping people and show
          you what moved. {isOwn ? "The street and the search" : "The street, the search and the business"} are made up.
        </p>
        <More href="/website-engine-optimization">How we help people find you</More>
      </div>
    </Ground>
  );
}
