/**
 * The people outside. Before the name is up they walk straight past it. Once
 * it is standing, more of them turn in at the door.
 */

import { drawPeople, makePerson, walkTo, type Person } from "@/blocks/people";
import { seeded } from "@/blocks/alphabet";
import { calm, tick, untick } from "@/blocks/ticker";
import type { StageController } from "@/blocks/controller";

interface Walker {
  p: Person;
  route: [number, number][];
  leg: number;
  enters: boolean;
}

export class Crowd {
  private readonly ctx: CanvasRenderingContext2D | null;
  private walkers: Walker[] = [];
  private readonly rand = seeded("crowd");
  private wait = 0;
  private begun = false;
  private w = 0;
  private h = 0;
  private dpr = 1;
  private alive = true;
  private seen = true;
  private readonly slow = calm();
  private readonly io: IntersectionObserver;
  /** Share of people who come in. */
  pull = 0.1;
  private held = false;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly stage: StageController,
    private readonly shade: string,
    private readonly opts: { max: number; tall: number; floor: () => number },
  ) {
    this.ctx = canvas.getContext("2d");
    this.io = new IntersectionObserver(([e]) => {
      this.seen = !!e?.isIntersecting;
      if (this.seen) this.wake();
    });
    this.io.observe(canvas);
  }

  private fit() {
    const { w, h } = this.stage.stage;
    const dpr = Math.min(1.75, devicePixelRatio || 1);
    if (w === this.w && h === this.h && dpr === this.dpr) return;
    this.w = w;
    this.h = h;
    this.dpr = dpr;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
  }

  /** The strip of open ground between the blocks and the words. */
  private band(): [number, number] {
    const n = this.stage.name;
    const top = n ? this.stage.oy + n.y + n.h : this.h * 0.5;
    const floor = this.opts.floor();
    return [top + this.opts.tall * 0.6, Math.max(top + this.opts.tall * 1.6, floor)];
  }

  private spawn(anywhere: boolean) {
    const [a, b] = this.band();
    const r = this.rand;
    const { tall } = this.opts;
    const y = a + (b - a) * (0.25 + r() * 0.75);
    const right = r() > 0.5;
    const x0 = right ? this.w + tall * 2 : -tall * 2;
    const p = makePerson(r, tall, { x: x0, y, heading: right ? Math.PI : 0 });
    const route: [number, number][] = [];
    const n = this.stage.name;
    const enters = !!n && r() < this.pull;
    if (enters) {
      const last = n.letters.filter((l) => l.y + l.h > n.y + n.h - 2);
      const l = last[Math.floor(r() * last.length)] ?? n.letters[0]!;
      const door = this.stage.ox + l.x + l.w * (0.3 + r() * 0.4);
      route.push([door + (right ? 1 : -1) * tall * (1 + r()), y], [door, a - tall * 0.55]);
    } else {
      route.push([this.w * (0.3 + r() * 0.4), a + (b - a) * (0.3 + r() * 0.7)], [right ? -tall * 3 : this.w + tall * 3, y]);
    }
    if (anywhere) {
      p.x = this.w * (0.06 + r() * 0.88);
      p.heading = right ? Math.PI : 0;
    }
    this.walkers.push({ p, route, leg: 0, enters });
  }

  wake() {
    if (this.alive) tick(this.frame);
  }

  /** Everybody stops where they are, or carries on. */
  hold(on: boolean) {
    this.held = on;
    this.wake();
  }

  private frame = (dt: number): boolean => {
    if (!this.alive || !this.seen || !this.ctx) return false;
    this.fit();
    if (!this.w || !this.stage.name) return true;
    if (!this.begun) {
      this.begun = true;
      for (let i = 0; i < this.opts.max * 0.75; i++) this.spawn(true);
    }
    const still = this.slow || this.held;
    if (!still) {
      this.wait -= dt;
      if (this.wait <= 0 && this.walkers.length < this.opts.max) {
        this.spawn(false);
        this.wait = 0.7 + this.rand() * 1.8;
      }
      this.walkers = this.walkers.filter((k) => {
        const [x, y] = k.route[k.leg]!;
        if (walkTo(k.p, x, y, dt)) {
          if (k.leg < k.route.length - 1) k.leg++;
          else if (k.enters) k.p.alpha -= dt * 3.2;
          else return false;
        }
        return k.p.alpha > 0;
      });
    }
    this.draw();
    return !still;
  };

  private draw() {
    const { ctx, stage } = this;
    if (!ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.scale(this.dpr, this.dpr);
    const cam = stage.stage.state.cam;
    drawPeople(
      ctx,
      this.walkers.map((k) => k.p),
      {
        light: stage.light,
        shade: this.shade,
        cam: [cam[0] * this.w, cam[1] * this.h, cam[2] * Math.max(this.w, this.h)],
        shaded: (x, y) => stage.stage.shaded(x, y),
      },
    );
  }

  dispose() {
    this.alive = false;
    untick(this.frame);
    this.io.disconnect();
  }
}
