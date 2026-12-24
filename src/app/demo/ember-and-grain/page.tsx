import type { Metadata } from "next";
import { pageMetadata, absoluteUrl } from "@/lib/seo";
import { graph, webPageSchema } from "@/lib/schema";
import { RestaurantDemo } from "@/components/demo/RestaurantDemo";

const title = "Ember & Grain, a restaurant we made up";
const description = "An invented restaurant, made by VelaBuilt to show what a small restaurant’s website could do. Walk in, read the menu, ask for a table and watch what happens on both sides.";
const base = pageMetadata({ title, description, path: "/demo/ember-and-grain" });
export const metadata: Metadata = {
  ...base,
  openGraph: { ...base.openGraph, images: [{ url: absoluteUrl("/demo/ember/interior.webp"), width: 1536, height: 1024, alt: "The dining room of Ember & Grain, a restaurant invented by VelaBuilt" }] },
  twitter: { ...base.twitter, images: [absoluteUrl("/demo/ember/interior.webp")] },
};

export default function RestaurantConceptPage() {
  return <>
    <RestaurantDemo />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: graph([webPageSchema({ path: "/demo/ember-and-grain", name: title, description })]) }} />
  </>;
}
