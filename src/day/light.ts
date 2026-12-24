/**
 * ONE WORKING DAY
 *
 * Every section of the site happens at a time of day, and that time decides
 * its colour and where its shadows fall. Morning light comes from the left,
 * evening light from the right, and the sun is always beyond the letters, so
 * shadows fall toward the reader.
 *
 * Colours come in sets that were checked together: `ink` reads on both the
 * lit ground and the shaded ground (tests/blocks.test.ts fails if not).
 */

import type { Light, Palette, RGB } from "@/blocks/renderer";

export const hex = (c: string): RGB => {
  const n = parseInt(c.slice(1), 16);
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

export interface Hour {
  /** Ground in the sun. */
  ground: string;
  /** Ground in the shade. */
  shade: string;
  /** Top of anything that stands up. */
  top: string;
  /** Its top when something shades it. */
  topShade: string;
  /** Its side when the sun is on it. */
  wall: string;
  /** Its front, always in shade. */
  front: string;
  ink: string;
  /** Text colour on `top`. */
  topInk: string;
  glow?: number;
}

export const HOURS = {
  sunrise: { ground: "#F7B52C", shade: "#CD7F22", top: "#FFF8EA", topShade: "#DDA66C", wall: "#FFF0CF", front: "#C98B4A", ink: "#201204", topInk: "#201204" },
  morning: { ground: "#BCDDE9", shade: "#83B0C3", top: "#FFFFFF", topShade: "#B4CBD6", wall: "#FFF7E4", front: "#8DADBB", ink: "#0C1D26", topInk: "#0C1D26" },
  late: { ground: "#5FB4DC", shade: "#3E8FB8", top: "#F6F7F4", topShade: "#A9C3CF", wall: "#FFF9EA", front: "#7FA2B2", ink: "#04141D", topInk: "#04141D" },
  noon: { ground: "#F3F3EF", shade: "#AEB4B7", top: "#FFFFFF", topShade: "#CBD0D2", wall: "#FFFFFF", front: "#949BA0", ink: "#141617", topInk: "#141617" },
  afternoon: { ground: "#FFD25E", shade: "#DB9A3A", top: "#FFFBF0", topShade: "#E3BD84", wall: "#FFF1CB", front: "#CF9F5C", ink: "#231603", topInk: "#231603" },
  evening: { ground: "#F47B3C", shade: "#CF5526", top: "#FFF1E0", topShade: "#DE9B78", wall: "#FFD9A4", front: "#BF7049", ink: "#1C0903", topInk: "#1C0903" },
  sunset: { ground: "#9B1F38", shade: "#6E1029", top: "#FFE6CF", topShade: "#C17C78", wall: "#FFB877", front: "#93494F", ink: "#FFF1E4", topInk: "#2A060E" },
  night: { ground: "#0F1A33", shade: "#0A1226", top: "#3A4E7A", topShade: "#24355C", wall: "#4C6192", front: "#1A2747", ink: "#F3EEDF", topInk: "#F3EEDF", glow: 0.85 },
  midnight: { ground: "#0B0A09", shade: "#050404", top: "#E9D3A8", topShade: "#8C7347", wall: "#F6E7C6", front: "#5F4C2C", ink: "#F4ECDC", topInk: "#1A1206", glow: 0.34 },
} as const satisfies Record<string, Hour>;

export type HourKey = keyof typeof HOURS;

export const palette = (key: HourKey): Palette => {
  const h = HOURS[key];
  return { ground: hex(h.ground), shade: hex(h.shade), top: hex(h.top), topShade: hex(h.topShade), wall: hex(h.wall) };
};

/** The floor of something sunk into this ground: lighter by day, darker by night. */
const well = (h: Hour) => {
  const [g, dark] = [hex(h.ground), h.ink > "#8"];
  return `rgb(${g.map((c) => Math.round(255 * (dark ? c * 0.55 : 1 - (1 - c) * 0.42))).join(" ")})`;
};

/** Custom properties for a section, usable in a server component. */
export const hourVars = (key: HourKey, minute: number): Record<string, string> => {
  const h: Hour = HOURS[key];
  const s = shadow(sunAt(minute));
  return {
    "--ground": h.ground,
    "--shade": h.shade,
    "--top": h.top,
    "--top-shade": h.topShade,
    "--front": h.front,
    "--ink": h.ink,
    "--top-ink": h.topInk,
    "--well": well(h),
    "--sx": s.x.toFixed(3),
    "--sy": s.y.toFixed(3),
  };
};

const RISE = 390; // 6:30 am
const SET = 1170; // 7:30 pm

/** Where the sun stands at a minute of the day. After dark, the moon. */
export function sunAt(minute: number): Light {
  const m = ((minute % 1440) + 1440) % 1440;
  if (m < RISE - 30 || m > SET + 40) return { from: -2.05, up: 0.62 };
  const t = Math.min(1, Math.max(0, (m - RISE) / (SET - RISE)));
  return { from: -2.72 + t * 2.3, up: 0.2 + Math.sin(Math.PI * t) * 0.82 };
}

/** How far a shadow falls for each pixel of height. */
export function shadow(l: Light) {
  const k = 1 / Math.tan(l.up);
  return { x: -Math.cos(l.from) * k, y: -Math.sin(l.from) * k };
}

export function clock(minute: number): string {
  const m = ((Math.round(minute / 5) * 5) % 1440 + 1440) % 1440;
  const h = Math.floor(m / 60);
  return `${((h + 11) % 12) + 1}:${String(m % 60).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
}
