import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { contours, hasGlyph, layout, normalise, shorten, svgPath } from "../src/blocks/alphabet";
import { HOURS, clock, hourVars, shadow, sunAt, type HourKey } from "../src/day/light";

const NAMES = ["AL", "KINGSON ENGINEERING", "O'NEILL & SONS", "24/7 LOCKSMITHS", "THE VERY LONG NAME OF A BUSINESS IN THE CITY"];
const BOXES = [[320, 200], [1160, 330], [1600, 420]] as const;

test("any name stays inside the space it is given", () => {
  for (const name of NAMES) {
    for (const [w, h] of BOXES) {
      const l = layout(name, w, h);
      assert.equal(l.letters.length, name.replaceAll(" ", "").length, name);
      for (const c of l.letters) {
        assert.ok(c.x >= -0.5 && c.x + c.w <= w + 0.5, `${name} at ${w}: ${c.ch} sideways`);
        assert.ok(c.y >= -0.5 && c.y + c.h <= h + 0.5, `${name} at ${w}: ${c.ch} up and down`);
      }
    }
  }
});

test("line breaks never split or lose a word", () => {
  for (const name of NAMES) assert.equal(layout(name, 700, 420).lines.join(" "), name);
});

test("the alphabet covers what a business name is made of, and draws it cleanly", () => {
  for (const ch of "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789&'.,+-/!?") {
    assert.ok(hasGlyph(ch), `no drawing for ${ch}`);
    for (const wide of [0.5, 1, 1.9]) {
      assert.ok(contours(ch, 100 * wide, 100).flat().every((p) => p.every(Number.isFinite)), `${ch} at ${wide}`);
    }
    assert.doesNotMatch(svgPath(ch, 0, 0, 90, 100), /NaN|Infinity/, ch);
  }
});

test("whatever is typed is made safe to build", () => {
  assert.equal(normalise("  joe’s   plumbing "), "JOE'S PLUMBING");
  assert.equal(normalise("<script>alert(1)</script>"), "SCRIPTALERT1/SCRIPT");
  assert.equal(normalise("🔥🔥"), "");
  assert.ok(normalise("x".repeat(400)).length <= 48);
  assert.equal(shorten("KINGSON ENGINEERING PVT LTD"), "KINGSON ENGINEERING");
});

test("names from any alphabet stand up in one piece", () => {
  const of = (name: string) => layout(normalise(name), 900, 300).letters.map((l) => l.ch);
  assert.deepEqual(of("Cafe\u0301"), ["C", "A", "F", "É"], "an accent stays on its letter");
  assert.deepEqual(of("مخبز النور"), ["مخبز النور"], "joined scripts are never pulled apart");
  assert.equal(of("さくら").length, 3);
});

test("the same name always gets the same skyline", () => {
  assert.deepEqual(layout("CEDAR ROOFING", 900, 300), layout("CEDAR ROOFING", 900, 300));
});

/* ── light ── */

const channel = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const lum = (rgb: number[]) => 0.2126 * channel(rgb[0]! / 255) + 0.7152 * channel(rgb[1]! / 255) + 0.0722 * channel(rgb[2]! / 255);
const rgb = (c: string) => (c.startsWith("#") ? [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) : c.match(/\d+/g)!.map(Number));
const contrast = (a: string, b: string) => {
  const [x, y] = [lum(rgb(a)), lum(rgb(b))];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};

test("words are readable at every hour, in the sun and in the shade", () => {
  for (const key of Object.keys(HOURS) as HourKey[]) {
    const h = HOURS[key];
    const pairs = { "ink on ground": [h.ink, h.ground], "ink on shade": [h.ink, h.shade], "ink on a field": [h.ink, hourVars(key, 720)["--well"]!], "slab text": [h.topInk, h.top], "main button": [h.ground, h.ink] };
    for (const [what, [a, b]] of Object.entries(pairs)) assert.ok(contrast(a!, b!) >= 4.5, `${key}: ${what} is ${contrast(a!, b!).toFixed(2)}`);
  }
});

test("fixed colors in the scenes are readable too", () => {
  for (const f of readdirSync("src", { recursive: true, encoding: "utf8" }).filter((n) => n.endsWith(".css"))) {
    for (const [rule] of readFileSync(`src/${f}`, "utf8").matchAll(/[^{}]*\{[^{}]*\}/g)) {
      const back = /background: (#[0-9a-f]{6});/i.exec(rule)?.[1];
      const ink = /[\s;]color: (#[0-9a-f]{3,6});/i.exec(rule)?.[1];
      if (!back || !ink) continue;
      const full = ink.length === 4 ? ink.replace(/[^#]/g, "$&$&") : ink;
      assert.ok(contrast(full, back) >= 4.5, `${f}: ${ink} on ${back} is ${contrast(full, back).toFixed(2)}`);
    }
  }
});

test("shadows fall toward the reader and cross over at midday", () => {
  for (let m = 0; m < 1440; m += 15) assert.ok(shadow(sunAt(m)).y > 0, clock(m));
  assert.ok(shadow(sunAt(480)).x > 0, "morning shadows fall to the right");
  assert.ok(shadow(sunAt(1080)).x < 0, "evening shadows fall to the left");
});

test("the clock reads like a clock", () => {
  assert.equal(clock(0), "12:00 am");
  assert.equal(clock(754), "12:35 pm");
  assert.equal(clock(1439), "12:00 am");
});
