import type { Metadata } from "next";
import Link from "next/link";
import { Band, Go } from "@/components/site/Page";
import { services } from "@/content/services";
import { Ground } from "@/day/Ground";
import { breadcrumbSchema, graph } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";
import css from "./page.module.css";

export const metadata: Metadata = pageMetadata({
  title: "What we do",
  description:
    "Websites, getting found on Google, answering calls and messages, following up on quotes and keeping track of customers. Take one, or have them work together.",
  path: "/what-we-do",
});

/** In the order a customer meets them. */
const day = [...services].sort((a, b) => a.from - b.from);

export default function WhatWeDoPage() {
  return (
    <>
      <Ground hour="noon" from={740} to={780} label="What we do" id="top">
        <div className={`wrap ${css.head}`}>
          <h1 className="t2">Five jobs. Take the ones you need.</h1>
          <p className="lede">
            They run in the order a customer meets them: they look for you, they read your website, they call, they wait for a price,
            and then somebody has to remember all of it.
          </p>
        </div>
      </Ground>

      {day.map((s) => (
        <Band key={s.slug} sign={s.sign} hour={s.hour} from={s.from} to={s.to} label={s.nav} id={s.slug}>
          <h2 className="t3">{s.nav}</h2>
          <p className="lede">{s.line}</p>
          <p>{s.summary}</p>
          <Link href={`/${s.slug}`} className="slab btn">
            {s.nav === "Websites" ? "How we make them" : "How it works"}
            <span className="sr">: {s.nav}</span>
          </Link>
        </Band>
      ))}

      <Go text="Not sure which one it is? Tell us what’s going wrong instead." label="Tell us" href="/start?focus=not-sure" />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: graph([
            breadcrumbSchema([
              { name: "Home", path: "/" },
              { name: "What we do", path: "/what-we-do" },
            ]),
          ]),
        }}
      />
    </>
  );
}
