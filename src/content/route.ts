/**
 * THE ROUTE — one enquiry, from a first search to a booked job.
 *
 * The homepage draws it as a single line with six stations, and every
 * service row repeats it in miniature with the stations that service covers
 * lit. Order is the order a customer meets the business.
 */

import type { ServiceSlug } from "./services";

export type StationId = "search" | "website" | "enquiry" | "reply" | "follow-up" | "booked";

export interface Station {
  readonly id: StationId;
  /** Where the customer is. */
  readonly name: string;
  /** What VelaBuilt builds at that point, in plain words. */
  readonly built: string;
}

export const stations: readonly Station[] = [
  { id: "search", name: "Search", built: "Google profile, local search and ads" },
  { id: "website", name: "Website", built: "A site that earns trust in seconds" },
  { id: "enquiry", name: "Enquiry", built: "Booking and quote forms that ask the right questions" },
  { id: "reply", name: "Reply", built: "An assistant that answers common questions at any hour" },
  { id: "follow-up", name: "Follow-up", built: "Reminders that stop the moment they reply" },
  { id: "booked", name: "Booked", built: "A record, a next step and an owner for every job" },
];

/** Which stations each service is responsible for. */
export const serviceStations: Record<ServiceSlug, readonly StationId[]> = {
  "website-engine-optimization": ["search"],
  "website-conversion-systems": ["website", "enquiry"],
  "ai-systems": ["enquiry", "reply"],
  "lead-follow-up-systems": ["follow-up"],
  "business-systems": ["booked"],
};

/** Services in the order a customer meets them along the route. */
export const routeOrder: readonly ServiceSlug[] = [
  "website-engine-optimization",
  "website-conversion-systems",
  "ai-systems",
  "lead-follow-up-systems",
  "business-systems",
];
