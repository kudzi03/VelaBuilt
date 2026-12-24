/**
 * What the visitor has told the page so far. Held in memory for this tab only:
 * nothing is written to the browser and nothing is sent anywhere, which is
 * what /privacy and /cookies promise.
 */

import { useSyncExternalStore } from "react";
import { normalise, shorten } from "@/blocks/alphabet";
import { TRADES, type Trade, type TradeId } from "./trades";
import type { Focus } from "@/content/enquiry-flow";

export interface Visit {
  trade: TradeId;
  /** As typed. Empty until the visitor gives a name. */
  own: string;
  /** Services they have tried, offered back on the contact form. */
  tried: readonly Focus[];
  /** Lines they ticked, offered back as the start of their message. */
  notes: readonly string[];
}

const first: Visit = { trade: "roofing", own: "", tried: [], notes: [] };
let visit = first;
const listeners = new Set<() => void>();

function set(next: Partial<Visit>) {
  visit = { ...visit, ...next };
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export const setOwn = (own: string) => set({ own });
export const setTrade = (trade: TradeId) => set({ trade });
export const markTried = (focus: Focus) => {
  if (!visit.tried.includes(focus)) set({ tried: [...visit.tried, focus] });
};
export const toggleNote = (note: string) =>
  set({ notes: visit.notes.includes(note) ? visit.notes.filter((n) => n !== note) : [...visit.notes, note] });
export const getVisit = () => visit;

/**
 * Words nobody wants to see six feet tall. Whole words only, because plenty of
 * real surnames begin the same way. The page keeps the example name instead.
 */
const NOT_ON_A_BUILDING =
  /\b(f+u+ck(s|ed|er|ers|ing)?|shit(s|ty|e)?|cunts?|nigg(er|a)s?|fag(s|got|gots)?|rap(e|es|ist)|whores?|bitch(es|y)?|nazis?|hitler)\b/i;

export interface Named {
  /** For the blocks: capitals, company endings dropped. */
  sign: string;
  /** For sentences: exactly as typed. */
  name: string;
  isOwn: boolean;
  trade: Trade;
}

export function named(v: Visit): Named {
  const trade = TRADES[v.trade];
  const typed = v.own.replace(/\s+/g, " ").trim().slice(0, 48);
  const sign = shorten(normalise(typed));
  const isOwn = sign.length > 0 && !NOT_ON_A_BUILDING.test(typed);
  return isOwn ? { sign, name: typed, isOwn, trade } : { sign: normalise(trade.name), name: trade.name, isOwn, trade };
}

export function useVisit(): Visit {
  return useSyncExternalStore(subscribe, getVisit, () => first);
}

export function useNamed(): Named {
  return named(useVisit());
}
