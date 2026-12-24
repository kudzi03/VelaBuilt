/**
 * Keeps one name on one patch of ground, lit for the time of day the reader
 * has reached. Draws only when something has changed, roughly while it is
 * changing and carefully once it stops.
 */

import { palette, shadow, sunAt, type HourKey, HOURS } from "@/day/light";
import { layout, type Layout } from "./alphabet";
import { BlockStage, pace, type Light, type Plain } from "./renderer";
import { calm, tick, untick } from "./ticker";

export interface StageOptions {
  canvas: HTMLCanvasElement;
  /** The patch of ground. */
  root: HTMLElement;
  /** Where on it the name should go. */
  box: HTMLElement;
  hour: HourKey;
  /** Minutes of the day at the top and bottom of the scroll past this stage. */
  from: number;
  to: number;
  /** Block height as a share of letter height. */
  height?: number;
  cam?: [number, number, number];
  maxLines?: number;
  align?: "left" | "center";
  stretch?: [number, number];
  /** Start painted flat on the ground and build when first seen. */
  build?: boolean;
  /** Fixed light, when the time of day should not follow the scroll. */
  still?: boolean;
  font?: string;
  /** Other buildings to stand around the name. */
  around?: (name: Layout, ox: number, oy: number, w: number, h: number) => Plain[];
  onDraw?: () => void;
  /** The graphics chip went away and won’t come back. */
  onLost?: () => void;
}

const ease = (t: number) => 1 - Math.pow(1 - t, 3);

export class StageController {
  readonly stage: BlockStage;
  name: Layout | null = null;
  light: Light;
  /** Added by dragging. Lets go when the reader scrolls on. */
  nudge = 0;
  private sign = "";
  private top = 0;
  private tall = 0;
  private vh = 0;
  private camX = 0;
  private camY = 0;
  private toX = 0;
  private toY = 0;
  private builtAt = -1;
  private freshAt = -1;
  private rough = false;
  private quiet = 0;
  private dirty = true;
  private seen = false;
  private alive = true;
  private before = 0;
  private readonly ro: ResizeObserver;
  private readonly io: IntersectionObserver;
  private readonly slow = calm();
  private lastVars = "";

  constructor(private readonly o: StageOptions) {
    this.stage = new BlockStage(o.canvas, o.font);
    this.light = sunAt((o.from + o.to) / 2);
    const st = this.stage.state;
    st.palette = palette(o.hour);
    st.height = o.height ?? 0.34;
    st.cam = o.cam ? [...o.cam] : [0.5, 1.2, 1.5];
    st.glow = (HOURS[o.hour] as { glow?: number }).glow ?? 0;
    st.rise = o.build && !this.slow ? 0 : 1;
    this.ro = new ResizeObserver(() => this.measure());
    this.ro.observe(o.root);
    this.ro.observe(o.box);
    this.io = new IntersectionObserver(
      ([e]) => {
        this.seen = !!e?.isIntersecting;
        if (this.seen) this.wake();
      },
      { rootMargin: "20% 0px" },
    );
    this.io.observe(o.root);
    addEventListener("scroll", this.onScroll, { passive: true });
    if (!this.slow && matchMedia("(hover: hover)").matches) addEventListener("pointermove", this.onPointer, { passive: true });
  }

  get ok() {
    return this.stage.ok;
  }
  get ox() {
    return this.stage.ox;
  }
  get oy() {
    return this.stage.oy;
  }

  private onScroll = () => {
    if (this.seen) this.wake();
  };

  private onPointer = (e: PointerEvent) => {
    if (!this.seen || e.pointerType === "touch") return;
    this.toX = (e.clientX / innerWidth - 0.5) * 0.3;
    this.toY = (e.clientY / innerHeight - 0.5) * 0.16;
    this.wake();
  };

  measure() {
    const r = this.o.root.getBoundingClientRect();
    if (!r.width || !r.height) return;
    this.top = r.top + scrollY;
    this.tall = r.height;
    this.vh = innerHeight;
    this.stage.inset = r.left > 2 || r.right < document.documentElement.clientWidth - 2;
    if (Math.round(r.width) !== this.stage.w || Math.round(r.height) !== this.stage.h) this.stage.resize(r.width, r.height);
    this.place();
    this.wake();
  }

  setSign(sign: string) {
    if (sign === this.sign) return;
    const was = this.sign;
    this.sign = sign;
    this.place();
    // Typing adds one building at a time.
    const st = this.stage.state;
    if (was && this.name && sign.startsWith(was) && sign.length - was.length < 3 && !this.slow) {
      const l = this.name.letters.at(-1)!;
      const pad = l.h * 0.04;
      st.fresh = [
        (this.ox + l.x - pad) / this.stage.w,
        (this.oy + l.y - pad) / this.stage.h,
        (this.ox + l.x + l.w + pad) / this.stage.w,
        (this.oy + l.y + l.h * 1.16) / this.stage.h,
      ];
      st.freshRise = 0;
      this.freshAt = 0;
    } else {
      st.fresh = null;
      st.freshRise = 1;
      this.freshAt = -1;
    }
    this.wake();
  }

  private place() {
    if (!this.sign || !this.stage.w) return;
    const r = this.o.root.getBoundingClientRect();
    const b = this.o.box.getBoundingClientRect();
    if (!b.width || !b.height) return;
    this.name = layout(this.sign, b.width, b.height, { maxLines: this.o.maxLines ?? 3, align: this.o.align, stretch: this.o.stretch });
    const x = b.left - r.left;
    const y = b.top - r.top;
    this.stage.setName(this.name, x, y, this.o.around?.(this.name, x, y, r.width, r.height));
    this.dirty = true;
  }

  /** Put the blocks up. Safe to call more than once. */
  build(replay = false) {
    if (this.slow) {
      this.stage.state.rise = 1;
    } else if (this.stage.state.rise < 1 || replay) {
      this.stage.state.rise = 0;
      this.builtAt = 0;
    }
    this.wake();
  }

  /** Lay the ground out again, for buildings that change height. */
  refresh() {
    this.place();
    this.wake();
  }

  invalidate() {
    this.dirty = true;
    this.wake();
  }

  wake() {
    if (this.alive) tick(this.frame);
  }

  private frame = (dt: number, now: number): boolean => {
    if (!this.alive || !this.seen || !this.name || !this.stage.w) return false;
    const st = this.stage.state;
    const { o } = this;
    let moving = this.dirty;

    if (this.builtAt >= 0) {
      this.builtAt += dt;
      st.rise = ease(Math.min(1, this.builtAt / 1.5));
      if (this.builtAt >= 1.5) this.builtAt = -1;
      moving = true;
    }
    if (this.freshAt >= 0) {
      this.freshAt += dt;
      const t = Math.min(1, this.freshAt / 0.42);
      st.freshRise = t === 1 ? 1 : 1 + 1.9 * Math.pow(t - 1, 3) + 0.9 * Math.pow(t - 1, 2);
      if (t === 1) this.freshAt = -1;
      moving = true;
    }

    // The sun, from how far this patch has scrolled up the window.
    const p = o.still || this.slow ? 0.5 : Math.min(1, Math.max(0, (this.vh - (this.top - scrollY)) / (this.vh + this.tall)));
    if (this.nudge) moving = true;
    const next = sunAt(o.from + (o.to - o.from) * p + this.nudge);
    if (Math.abs(next.from - this.light.from) + Math.abs(next.up - this.light.up) > 0.0006) {
      this.light = next;
      moving = true;
    }
    st.light = this.light;

    const dx = this.toX - this.camX;
    const dy = this.toY - this.camY;
    if (Math.abs(dx) + Math.abs(dy) > 0.0012) {
      const k = 1 - Math.exp(-dt * 7);
      this.camX += dx * k;
      this.camY += dy * k;
      moving = true;
    }
    const cam = o.cam ?? [0.5, 1.2, 1.5];
    st.cam = [cam[0] + this.camX, cam[1] + this.camY, cam[2]];

    if (moving) {
      if (this.rough && this.before) pace(now - this.before);
      this.before = now;
      this.stage.fine = false;
      this.rough = true;
      this.quiet = 0;
      this.dirty = false;
      if (!this.stage.draw()) return this.lost();
      this.vars();
      o.onDraw?.();
      return true;
    }
    this.before = 0;
    this.quiet += dt;
    if (this.rough && this.quiet > 0.16) {
      this.stage.fine = true;
      if (!this.stage.draw()) return this.lost();
      this.rough = false;
      o.onDraw?.();
    }
    return this.rough;
  };

  private lost() {
    this.o.onLost?.();
    return false;
  }

  /** Let buttons and cards on this patch follow the same sun. */
  private vars() {
    const s = shadow(this.light);
    const key = `${s.x.toFixed(1)},${s.y.toFixed(1)}`;
    if (key === this.lastVars) return;
    this.lastVars = key;
    this.o.root.style.setProperty("--sx", s.x.toFixed(2));
    this.o.root.style.setProperty("--sy", s.y.toFixed(2));
  }

  dispose() {
    this.alive = false;
    untick(this.frame);
    this.ro.disconnect();
    this.io.disconnect();
    removeEventListener("scroll", this.onScroll);
    removeEventListener("pointermove", this.onPointer);
    this.stage.dispose();
  }
}
