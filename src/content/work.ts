/**
 * WORK
 *
 *   client   a real business, with a live site anyone can visit
 *   own      something VelaBuilt made for itself
 *   concept  an invented business, always labelled as one
 *
 * No results are quoted anywhere, because none were measured.
 */

import type { HourKey } from "@/day/light";

export interface Work {
  readonly slug: string;
  readonly kind: "client" | "own" | "concept";
  readonly title: string;
  readonly sign: string;
  /** Shown on every appearance. */
  readonly label: string;
  readonly what: string;
  readonly href: string;
  readonly live?: string;
  readonly hour: HourKey;
}

export const works: readonly Work[] = [
  {
    slug: "kingson-engineering",
    kind: "client",
    title: "Kingson Engineering",
    sign: "Kingson Engineering",
    label: "Steelwork and fabrication, Harare, Zimbabwe",
    what: "Their own projects up front, then every service explained in detail, then a plain list of what to send for a price.",
    href: "/work/kingson-engineering",
    live: "https://www.kingsonengineering.co.zw/",
    hour: "noon",
  },
  {
    slug: "cardio-life",
    kind: "client",
    title: "Cardio Life",
    sign: "Cardio Life",
    label: "First aid and safety training, Botswana",
    what: "People buying training for work have to prove the trainer is accredited. So that’s the first thing the page tells them.",
    href: "/work/cardio-life",
    live: "https://www.cardiolife.co.bw/",
    hour: "late",
  },
  {
    slug: "ember-and-grain",
    kind: "concept",
    title: "Ember & Grain",
    sign: "Ember & Grain",
    label: "A restaurant we made up, to show what we’d do with one",
    what: "Walk in, read the menu, ask for a table, then see what happens to that request afterward.",
    href: "/demo/ember-and-grain",
    hour: "night",
  },
  {
    slug: "the-dot",
    kind: "own",
    title: "The Dot",
    sign: "The Dot",
    label: "Our own 30-second film",
    what: "One missed call, followed all the way to the customer who went somewhere else.",
    href: "/work#the-dot",
    hour: "midnight",
  },
];
