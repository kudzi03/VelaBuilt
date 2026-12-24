/** Painting the roofs of a name, by hand or by itself. */

import { contours, hasGlyph, trace } from "@/blocks/alphabet";
import type { StageController } from "@/blocks/controller";
import { calm, tick, untick } from "@/blocks/ticker";

type Point = readonly [number, number];

const GRID = 170;

export class Painting {
  private readonly coat = document.createElement("canvas");
  private readonly ctx = this.coat.getContext("2d")!;
  private readonly small = document.createElement("canvas");
  private readonly sctx = this.small.getContext("2d", { willReadFrequently: true })!;
  private mask: Uint8Array = new Uint8Array(0);
  private area = 1;
  private last: Point | null = null;
  private route: Point[] = [];
  private sinceCount = 0;
  private forSign = "";
  private forW = 0;
  /** Roller in the air: the route waits. */
  private held = false;
  covered = 0;

  constructor(
    private readonly c: StageController,
    private readonly onChange: (covered: number) => void,
  ) {}

  /** Start with clean roofs. */
  clear() {
    this.stop();
    this.covered = 0;
    this.fit(true);
    this.c.stage.setPaint(this.coat);
    this.c.invalidate();
  }

  private fit(force = false) {
    const { stage, name } = this.c;
    if (!name || !stage.w) return;
    const sign = name.lines.join("/");
    if (!force && sign === this.forSign && stage.w === this.forW) return;
    this.forSign = sign;
    this.forW = stage.w;
    this.covered = 0;
    const k = Math.min(1, 1100 / stage.w);
    this.coat.width = Math.round(stage.w * k);
    this.coat.height = Math.round(stage.h * k);
    this.ctx.scale(k, k);
    this.ctx.lineCap = this.ctx.lineJoin = "round";
    this.ctx.strokeStyle = "#fff";
    this.ctx.lineWidth = Math.max(26, name.cap * 0.46);

    // Which small squares are roof, so we know how much is left to do.
    const g = GRID / stage.w;
    this.small.width = GRID;
    this.small.height = Math.max(1, Math.round(stage.h * g));
    this.sctx.setTransform(g, 0, 0, g, 0, 0);
    this.sctx.fillStyle = "#fff";
    for (const l of name.letters) {
      const path = new Path2D();
      if (hasGlyph(l.ch)) for (const o of contours(l.ch, l.w, l.h)) trace(path, o, this.c.ox + l.x, this.c.oy + l.y);
      else path.rect(this.c.ox + l.x, this.c.oy + l.y, l.w, l.h);
      this.sctx.fill(path, "evenodd");
    }
    const px = this.sctx.getImageData(0, 0, this.small.width, this.small.height).data;
    this.mask = new Uint8Array(px.length / 4);
    this.area = 0;
    for (let i = 0; i < this.mask.length; i++) if (px[i * 4 + 3]! > 120) this.area += this.mask[i] = 1;
    this.area = Math.max(1, this.area);
  }

  /** From a point on the screen to the point of the roof under it. */
  private roof([x, y]: Point): Point {
    const { stage } = this.c;
    const [cx, cy, d] = stage.state.cam;
    const lift = (stage.blockHeight * 0.8) / (d * Math.max(stage.w, stage.h));
    return [x + (cx * stage.w - x) * lift, y + (cy * stage.h - y) * lift];
  }

  /** The visitor’s hand, in stage pixels. Null when it lifts. */
  hand(p: Point | null) {
    this.stop();
    if (!p) {
      this.last = null;
      return this.count();
    }
    this.stroke(this.roof(p));
  }

  private stroke(p: Point) {
    this.fit();
    const from = this.last ?? [p[0] - 0.01, p[1]];
    this.ctx.beginPath();
    this.ctx.moveTo(from[0], from[1]);
    this.ctx.lineTo(p[0], p[1]);
    this.ctx.stroke();
    this.last = p;
    this.c.stage.setPaint(this.coat);
    this.c.invalidate();
    if (++this.sinceCount > 7) this.count();
  }

  private count() {
    this.sinceCount = 0;
    if (!this.mask.length) return;
    const { width: w, height: h } = this.small;
    this.sctx.setTransform(1, 0, 0, 1, 0, 0);
    this.sctx.clearRect(0, 0, w, h);
    this.sctx.drawImage(this.coat, 0, 0, w, h);
    const px = this.sctx.getImageData(0, 0, w, h).data;
    let done = 0;
    for (let i = 0; i < this.mask.length; i++) if (this.mask[i] && px[i * 4 + 3]! > 110) done++;
    this.covered = done / this.area;
    this.onChange(this.covered);
  }

  /** Paint the whole thing without being asked twice. */
  auto() {
    const n = this.c.name;
    if (!n) return;
    this.fit();
    this.last = null;
    this.route = [];
    this.held = false;
    const tops = [...new Set(n.letters.map((l) => Math.round(l.y)))].sort((a, b) => a - b);
    let flip = false;
    for (const top of tops) {
      const row = n.letters.filter((l) => Math.round(l.y) === top);
      const x0 = this.c.ox + Math.min(...row.map((l) => l.x));
      const x1 = this.c.ox + Math.max(...row.map((l) => l.x + l.w));
      const h = row[0]!.h;
      for (const f of [0.18, 0.52, 0.86]) {
        const y = this.c.oy + top + h * f;
        this.route.push(...((flip ? [[x1, y], [x0, y]] : [[x0, y], [x1, y]]) as Point[]));
        flip = !flip;
      }
    }
    if (calm()) {
      for (const p of this.route) this.stroke(p);
      this.route = [];
      this.count();
      return;
    }
    tick(this.frame);
  }

  hold(on: boolean) {
    this.held = on;
    if (!on && this.route.length) tick(this.frame);
  }

  private frame = (dt: number): boolean => {
    if (this.held) return false;
    let go = dt * this.c.stage.w * 0.72;
    while (go > 0 && this.route.length) {
      const [x, y] = this.route[0]!;
      const [a, b] = this.last ?? this.route[0]!;
      const d = Math.hypot(x - a, y - b);
      if (d <= go) {
        this.stroke([x, y]);
        this.route.shift();
        go -= Math.max(1, d);
      } else {
        this.stroke([a + ((x - a) / d) * go, b + ((y - b) / d) * go]);
        go = 0;
      }
    }
    if (!this.route.length) this.count();
    return this.route.length > 0;
  };

  stop() {
    this.route = [];
    this.held = false;
    untick(this.frame);
  }
}
