/**
 * PEOPLE, SEEN FROM ABOVE
 *
 * From straight up, a person is a pair of shoulders. It is the shadow that
 * tells you who they are: someone walking, someone with a ladder, someone with
 * a child, someone with a dog. Shadows are drawn as the side view the sun
 * sees, laid out along the ground, so they stretch and swing with the light.
 */

import type { Light } from "./renderer";

export type Prop = "none" | "ladder" | "bag" | "child" | "dog" | "umbrella";

export interface Person {
  x: number;
  y: number;
  /** Direction of travel, radians. */
  heading: number;
  /** Pixels per second. 0 = standing. */
  speed: number;
  /** How tall, in ground pixels. */
  tall: number;
  phase: number;
  coat: string;
  hair: string;
  prop: Prop;
  /** 0–1, for people arriving and leaving. */
  alpha: number;
}

export interface Scene {
  light: Light;
  shade: string;
  /** Camera, in ground pixels, with its height above the ground. */
  cam: readonly [number, number, number];
  /** True where a building already shades the ground. */
  shaded?: (x: number, y: number) => boolean;
}

const COATS = ["#1D3A5F", "#C8412B", "#F4EFE4", "#2C2A28", "#3F7D58", "#E7B23A", "#7A4B8C", "#B7C4CC"];
const HAIR = ["#1A1412", "#2B1B12", "#4A2E1A", "#0F0D0C", "#8A8580", "#6B3A1E"];

const pick = <T,>(from: readonly T[], rand: () => number) => from[Math.floor(rand() * from.length)]!;

export function makePerson(rand: () => number, tall: number, over: Partial<Person> = {}): Person {
  const props: Prop[] = ["none", "none", "none", "bag", "bag", "child", "dog", "ladder", "umbrella"];
  return {
    x: 0,
    y: 0,
    heading: 0,
    speed: tall * (0.62 + rand() * 0.3),
    tall: tall * (0.92 + rand() * 0.16),
    phase: rand() * 6.28,
    coat: pick(COATS, rand),
    hair: pick(HAIR, rand),
    prop: pick(props, rand),
    alpha: 1,
    ...over,
  };
}

type Ctx = CanvasRenderingContext2D;

/** One figure from the side, one unit tall, feet at the origin, y up. */
function figure(ctx: Ctx, phase: number, stride: number, walking: boolean) {
  const swing = walking ? Math.sin(phase) : 0.12;
  const reach = 0.24 * stride;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  // Legs, each with a knee.
  ctx.lineWidth = 0.088;
  for (const side of [1, -1]) {
    const s = swing * side;
    const lift = walking ? Math.max(0, Math.cos(phase) * side) * 0.09 : 0;
    ctx.beginPath();
    ctx.moveTo(0.01 * side, 0.5);
    ctx.lineTo(s * reach * 0.55 + 0.035 * stride, 0.27 + lift * 0.5);
    ctx.lineTo(s * reach, 0.03 + lift);
    ctx.lineTo(s * reach + 0.06 * stride, 0.02 + lift);
    ctx.stroke();
  }
  // Body.
  ctx.lineWidth = 0.17;
  ctx.beginPath();
  ctx.moveTo(0, 0.54);
  ctx.lineTo(0.015 * stride, 0.76);
  ctx.stroke();
  // Arms swing against the legs.
  ctx.lineWidth = 0.058;
  for (const side of [1, -1]) {
    const s = -swing * side * 0.15 * stride;
    ctx.beginPath();
    ctx.moveTo(0.01, 0.79);
    ctx.lineTo(s * 0.6 + 0.02 * side, 0.62);
    ctx.lineTo(s * 1.25 + 0.05 * stride, 0.47);
    ctx.stroke();
  }
  // Neck and head.
  ctx.lineWidth = 0.06;
  ctx.beginPath();
  ctx.moveTo(0.015, 0.8);
  ctx.lineTo(0.02, 0.9);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0.025, 0.93, 0.062, 0.073, 0, 0, 7);
  ctx.fill();
}

function carried(ctx: Ctx, p: Person, stride: number) {
  switch (p.prop) {
    case "bag":
      ctx.beginPath();
      ctx.roundRect(-0.03, 0.3, 0.19, 0.17, 0.02);
      ctx.fill();
      break;
    case "ladder":
      ctx.lineWidth = 0.034;
      ctx.beginPath();
      ctx.moveTo(-0.72 * stride - 0.12, 0.66);
      ctx.lineTo(0.78 * stride + 0.12, 0.86);
      ctx.moveTo(-0.72 * stride - 0.12, 0.76);
      ctx.lineTo(0.78 * stride + 0.12, 0.96);
      for (let i = 0; i < 7; i++) {
        const t = i / 6;
        const x = -0.72 * stride - 0.12 + t * (1.5 * stride + 0.24);
        ctx.moveTo(x, 0.66 + t * 0.2);
        ctx.lineTo(x, 0.76 + t * 0.2);
      }
      ctx.stroke();
      break;
    case "umbrella":
      ctx.lineWidth = 0.022;
      ctx.beginPath();
      ctx.moveTo(0.06, 0.6);
      ctx.lineTo(0.06, 1.16);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0.06, 1.0, 0.31, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      break;
  }
}

function dog(ctx: Ctx, phase: number, walking: boolean) {
  const s = walking ? Math.sin(phase * 1.7) * 0.06 : 0.02;
  ctx.lineCap = "round";
  ctx.lineWidth = 0.1;
  ctx.beginPath();
  ctx.moveTo(-0.13, 0.22);
  ctx.lineTo(0.12, 0.23);
  ctx.stroke();
  ctx.lineWidth = 0.034;
  ctx.beginPath();
  for (const [x, d] of [
    [-0.14, s],
    [-0.1, -s],
    [0.1, s],
    [0.14, -s],
  ] as const) {
    ctx.moveTo(x, 0.2);
    ctx.lineTo(x + d, 0.02);
  }
  ctx.moveTo(-0.17, 0.25);
  ctx.lineTo(-0.25, 0.35);
  ctx.stroke();
  ctx.lineWidth = 0.07;
  ctx.beginPath();
  ctx.moveTo(0.14, 0.26);
  ctx.lineTo(0.2, 0.34);
  ctx.lineTo(0.27, 0.33);
  ctx.stroke();
}

/** Lay a side view along the ground, pointing away from the sun. */
function lay(ctx: Ctx, base: DOMMatrix, x: number, y: number, tall: number, light: Light, mirror: number) {
  const k = 1 / Math.tan(light.up);
  const dx = -Math.cos(light.from);
  const dy = -Math.sin(light.from);
  ctx.setTransform(base);
  // Across the shadow is one body width; along it is the body, stretched.
  ctx.transform(-dy * tall * mirror, dx * tall * mirror, dx * tall * k, dy * tall * k, x, y);
}

export function drawPeople(ctx: Ctx, people: readonly Person[], scene: Scene) {
  const base = ctx.getTransform();
  const { light, cam } = scene;

  ctx.fillStyle = scene.shade;
  ctx.strokeStyle = scene.shade;
  for (const p of people) {
    if (p.alpha <= 0.02 || scene.shaded?.(p.x, p.y)) continue;
    const walking = p.speed > 1;
    // Seen side on to the sun, a stride is wide. Walking into it, it is thin.
    const across = Math.sin(p.heading - light.from);
    const stride = 0.35 + 0.65 * Math.abs(across);
    const mirror = across >= 0 ? 1 : -1;
    ctx.globalAlpha = p.alpha;
    lay(ctx, base, p.x, p.y, p.tall, light, mirror);
    figure(ctx, p.phase, stride, walking);
    carried(ctx, p, stride);
    if (p.prop === "child") {
      const r = p.tall * 0.42;
      lay(ctx, base, p.x + Math.cos(p.heading + 1.57) * r, p.y + Math.sin(p.heading + 1.57) * r, p.tall * 0.62, light, mirror);
      figure(ctx, p.phase * 1.5, stride, walking);
    }
    if (p.prop === "dog") {
      const r = p.tall * 0.62;
      lay(ctx, base, p.x + Math.cos(p.heading + 0.7) * r, p.y + Math.sin(p.heading + 0.7) * r, p.tall * 0.95, light, mirror);
      dog(ctx, p.phase, walking);
    }
  }

  ctx.setTransform(base);
  for (const p of people) {
    if (p.alpha <= 0.02) continue;
    ctx.globalAlpha = p.alpha;
    body(ctx, p, p.x, p.y, p.tall, cam);
    if (p.prop === "child") {
      const r = p.tall * 0.42;
      body(ctx, { ...p, coat: "#E4572E", phase: p.phase * 1.5 }, p.x + Math.cos(p.heading + 1.57) * r, p.y + Math.sin(p.heading + 1.57) * r, p.tall * 0.62, cam);
    }
    if (p.prop === "dog") {
      const r = p.tall * 0.62;
      const x = p.x + Math.cos(p.heading + 0.7) * r;
      const y = p.y + Math.sin(p.heading + 0.7) * r;
      ctx.strokeStyle = "#5A3A22";
      ctx.lineCap = "round";
      ctx.lineWidth = p.tall * 0.13;
      ctx.beginPath();
      ctx.moveTo(x - Math.cos(p.heading) * p.tall * 0.14, y - Math.sin(p.heading) * p.tall * 0.14);
      ctx.lineTo(x + Math.cos(p.heading) * p.tall * 0.2, y + Math.sin(p.heading) * p.tall * 0.2);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
}

/** The part of a person you can see from up here. */
function body(ctx: Ctx, p: Person, x: number, y: number, tall: number, cam: Scene["cam"]) {
  // Things that stand up lean away from the camera, the same as the blocks.
  const lean = (z: number): [number, number] => [x + ((x - cam[0]) * z * tall) / cam[2], y + ((y - cam[1]) * z * tall) / cam[2]];
  const walking = p.speed > 1;
  const c = Math.cos(p.heading);
  const s = Math.sin(p.heading);
  const step = walking ? Math.sin(p.phase) * tall * 0.17 : 0;

  ctx.fillStyle = "#1B1613";
  for (const side of [1, -1]) {
    ctx.beginPath();
    ctx.ellipse(x + c * step * side - s * side * tall * 0.055, y + s * step * side + c * side * tall * 0.055, tall * 0.085, tall * 0.05, p.heading, 0, 7);
    ctx.fill();
  }
  const [hx, hy] = lean(0.5);
  const [sx, sy] = lean(0.8);
  ctx.strokeStyle = p.coat;
  ctx.lineCap = "round";
  ctx.lineWidth = tall * 0.2;
  ctx.beginPath();
  ctx.moveTo(hx, hy);
  ctx.lineTo(sx, sy);
  ctx.stroke();
  ctx.lineWidth = tall * 0.15;
  ctx.beginPath();
  ctx.moveTo(sx - s * tall * 0.13, sy + c * tall * 0.13);
  ctx.lineTo(sx + s * tall * 0.13, sy - c * tall * 0.13);
  ctx.stroke();

  if (p.prop === "ladder") {
    const [lx, ly] = lean(0.86);
    const ox = lx - s * tall * 0.17;
    const oy = ly + c * tall * 0.17;
    ctx.strokeStyle = "#D9D3C4";
    ctx.lineWidth = tall * 0.05;
    ctx.beginPath();
    for (const o of [-0.05, 0.05]) {
      ctx.moveTo(ox - c * tall * 0.9 - s * tall * o, oy - s * tall * 0.9 + c * tall * o);
      ctx.lineTo(ox + c * tall * 0.95 - s * tall * o, oy + s * tall * 0.95 + c * tall * o);
    }
    ctx.stroke();
  }
  const [ex, ey] = lean(0.95);
  if (p.prop === "umbrella") {
    const [ux, uy] = lean(1.1);
    ctx.fillStyle = "#C8412B";
    ctx.beginPath();
    ctx.arc(ux, uy, tall * 0.3, 0, 7);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,.55)";
    ctx.lineWidth = tall * 0.02;
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 4 + p.heading;
      ctx.moveTo(ux - Math.cos(a) * tall * 0.3, uy - Math.sin(a) * tall * 0.3);
      ctx.lineTo(ux + Math.cos(a) * tall * 0.3, uy + Math.sin(a) * tall * 0.3);
    }
    ctx.stroke();
    return;
  }
  ctx.fillStyle = p.hair;
  ctx.beginPath();
  ctx.ellipse(ex, ey, tall * 0.088, tall * 0.075, p.heading, 0, 7);
  ctx.fill();
}

/** Walk toward a point. Returns true on arrival. */
export function walkTo(p: Person, x: number, y: number, dt: number): boolean {
  const dx = x - p.x;
  const dy = y - p.y;
  const d = Math.hypot(dx, dy);
  if (d < 1.5) return true;
  const want = Math.atan2(dy, dx);
  let turn = want - p.heading;
  while (turn > Math.PI) turn -= 2 * Math.PI;
  while (turn < -Math.PI) turn += 2 * Math.PI;
  p.heading += turn * Math.min(1, dt * 6);
  const go = Math.min(d, p.speed * dt);
  p.x += (dx / d) * go;
  p.y += (dy / d) * go;
  p.phase += (go / p.tall) * 6.2;
  return false;
}
