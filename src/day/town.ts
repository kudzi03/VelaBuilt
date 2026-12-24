/** Ordinary buildings around a name: streets, blocks, nothing with a sign on it. */

import { seeded, type Layout } from "@/blocks/alphabet";
import type { Plain } from "@/blocks/renderer";

export function town(name: Layout, ox: number, oy: number, w: number, h: number): Plain[] {
  const out: Plain[] = [];
  const rand = seeded("town");
  const street = Math.max(20, Math.min(w, h) * 0.05);
  const left = ox + name.x - street;
  const right = ox + name.x + name.w + street;
  const top = oy + name.y;
  const bottom = top + name.h;
  const row = Math.max(54, Math.min(150, h * 0.17));

  /** Fill a strip of land with buildings, some of them in two parts. */
  const fill = (x0: number, x1: number, y: number, rh: number) => {
    let x = x0;
    while (x < x1 - 14) {
      const bw = Math.min(x1 - x, row * (0.62 + rand() * 1.15));
      const last = x1 - x - bw < row * 0.5;
      const width = last ? x1 - x : bw;
      const inset = rand() * rh * 0.16;
      const z = 0.26 + rand() * 0.5;
      const b = { x, y: y + inset, w: width - street * 0.34, h: rh - inset };
      if (rand() < 0.42 && b.w > 50) {
        const cut = b.w * (0.35 + rand() * 0.3);
        out.push({ ...b, w: cut, z }, { ...b, x: b.x + cut, w: b.w - cut, y: b.y + rh * 0.14, h: b.h - rh * 0.14, z: z * 0.55 });
      } else {
        out.push({ ...b, z });
      }
      x += width;
    }
  };

  // Behind the name, as far as the edge of the picture.
  for (let y = top - street - row; y > -row; y -= row + street) fill(-30, w + 30, y, row);
  // Either side of it.
  const rows = Math.max(1, Math.round((bottom - top) / (row + street)));
  const rh = (bottom - top - street * (rows - 1)) / rows;
  for (let i = 0; i < rows; i++) {
    const y = top + i * (rh + street);
    if (left > 30) fill(-30, left, y, rh);
    if (right < w - 30) fill(right, w + 30, y, rh);
  }
  return out;
}
