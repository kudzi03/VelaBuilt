import type { Metadata } from "next";
import { Go, PageHead, Points, Steps } from "@/components/site/Page";
import css from "@/components/site/Page.module.css";
import { Ground } from "@/day/Ground";
import { breadcrumbSchema, graph } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "How we work",
  description:
    "How a job with VelaBuilt goes: we find out what’s going wrong, look at what you already have, show you something that works, build the rest and hand it over.",
  path: "/approach",
});

const STEPS = [
  { name: "You tell us what’s going wrong", body: "In your words. “People keep calling the wrong number” is a perfectly good brief." },
  { name: "We look at what you’ve got", body: "Sometimes a rebuild isn’t needed. If a smaller fix will do, that’s what we’ll suggest." },
  { name: "You get it in writing", body: "What we’ll do, what it costs and how long it takes, before anything is built." },
  { name: "You try a working version", body: "On your own phone, with your own business in it. Then we change what isn’t right and build the rest." },
  { name: "We hand it over properly", body: "Logins, instructions, and a walk through all of it, so nothing depends on you calling us." },
];

const RULES = [
  { name: "Your team stays in charge", body: "The tools do the remembering and the chasing. People decide what gets said and what gets done." },
  { name: "It has to work for everyone", body: "Quick to load, right on a phone, and usable with a keyboard or a screen reader." },
  { name: "Nothing made up", body: "No invented reviews, no borrowed logos, no numbers we can’t show you." },
  { name: "Yours if you leave", body: "The domain, the accounts and the information are in your name from the start." },
];

export default function ApproachPage() {
  return (
    <>
      <PageHead
        sign="In writing"
        title="How we work"
        lede="You’ll know what we’re doing, what it costs and how long it takes before we start. Then it goes like this."
        hour="afternoon"
        from={870}
        to={930}
      />

      <Ground hour="noon" from={740} to={780} label="Start to finish" id="steps">
        <div className={`wrap pad ${css.section}`}>
          <h2 className="t2">Start to finish</h2>
          <Steps items={STEPS} />
        </div>
      </Ground>

      <Ground hour="late" from={650} to={700} label="Things we stick to" id="rules">
        <div className={`wrap pad ${css.section}`}>
          <h2 className="t2">Things we stick to</h2>
          <Points items={RULES} />
        </div>
      </Ground>

      <Go text="Step one is yours. It takes a couple of minutes." />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: graph([
            breadcrumbSchema([
              { name: "Home", path: "/" },
              { name: "How we work", path: "/approach" },
            ]),
          ]),
        }}
      />
    </>
  );
}
