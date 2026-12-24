import type { Metadata } from "next";
import Link from "next/link";
import { faqsFor } from "@/content/faq";
import { getService, type ServiceSlug } from "@/content/services";
import { Ground } from "@/day/Ground";
import { breadcrumbSchema, faqSchema, graph, serviceSchema } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";
import { Familiar } from "./Familiar";
import { Go, PageHead, Points, Questions, Steps } from "./Page";
import css from "./Page.module.css";

export function serviceMetadata(slug: ServiceSlug): Metadata {
  const s = getService(slug);
  return pageMetadata({ title: s.title, description: s.summary, path: `/${slug}` });
}

/**
 * Every service page asks "does this sound like you?" first, lets people try
 * the thing second, and explains it third.
 */
export function ServicePage({ slug, also, children }: { slug: ServiceSlug; also: readonly ServiceSlug[]; children: React.ReactNode }) {
  const s = getService(slug);
  const faqs = faqsFor(slug);
  const start = `/start?focus=${s.focus}`;
  return (
    <>
      <PageHead sign={s.sign} title={s.title} lede={s.intro} hour={s.hour} from={s.from} to={s.to}>
        <Link href={start} className="slab btn" data-main="">
          {s.cta}
        </Link>
      </PageHead>

      <Ground hour="noon" from={700} to={740} label="Sound familiar?" id="familiar">
        <Familiar items={s.familiar} href={start} />
      </Ground>

      {children}

      <Ground hour="noon" from={760} to={800} label="What you get" id="what">
        <div className={`wrap pad ${css.section}`}>
          <h2 className="t2">What you get</h2>
          <Points items={s.does} />
        </div>
        <div className={`wrap ${css.section} ${css.order}`}>
          <h2 className="t2">How it goes</h2>
          <Steps items={s.steps} />
        </div>
      </Ground>

      <Ground hour="sunset" from={1130} to={1150} label="When you don’t need this" id="unless">
        <div className={`wrap pad ${css.unless}`}>
          <h2 className="t3">When you don’t need this</h2>
          <p className="t1">{s.unless}</p>
        </div>
      </Ground>

      <Ground hour="noon" from={760} to={800} label="Questions" id="questions">
        <div className="wrap pad">
          <Questions items={faqs} title="Before you ask" />
        </div>
      </Ground>

      <Go text={s.line} label={s.cta} href={start} also={also} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: graph([
            serviceSchema(s),
            breadcrumbSchema([
              { name: "Home", path: "/" },
              { name: "What we do", path: "/what-we-do" },
              { name: s.nav, path: `/${slug}` },
            ]),
            faqSchema(faqs),
          ]),
        }}
      />
    </>
  );
}
