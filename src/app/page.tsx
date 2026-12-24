import type { Metadata } from "next";
import { faqsFor } from "@/content/faq";
import { site } from "@/content/site";
import { pageMetadata } from "@/lib/seo";
import { faqSchema, graph, webPageSchema } from "@/lib/schema";
import { Answer } from "@/scenes/Answer";
import { Begin } from "@/scenes/Begin";
import { Chase } from "@/scenes/Chase";
import { Closed } from "@/scenes/Closed";
import { Found } from "@/scenes/Found";
import { Hero } from "@/scenes/Hero";
import { Sorted } from "@/scenes/Sorted";
import { Visit } from "@/scenes/Visit";
import { Work } from "@/scenes/Work";

const title = "VelaBuilt: websites, call answering and follow-up for service businesses";

export const metadata: Metadata = pageMetadata({ title, description: site.shortDescription, path: "/", bareTitle: true });

/** One working day, with the visitor’s name on the building. */
export default function Home() {
  return (
    <>
      <Hero />
      <Found />
      <Visit />
      <Answer />
      <Work />
      <Chase />
      <Sorted />
      <Closed />
      <Begin />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: graph([webPageSchema({ path: "/", name: title, description: site.shortDescription }), faqSchema(faqsFor("home"))]),
        }}
      />
    </>
  );
}
