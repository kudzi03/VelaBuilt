import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { site } from "@/content/site";
import { getService, services } from "@/content/services";
import { faqsFor } from "@/content/faq";
import { workItems, workCategories } from "@/content/work";
import { STAGES, PRINCIPLES } from "@/content/approach";
import { routeOrder, serviceStations } from "@/content/route";
import { pageMetadata } from "@/lib/seo";
import { faqSchema, graph, serviceSchema, webPageSchema } from "@/lib/schema";
import { Reveal } from "@/components/ui/Reveal";
import { ArrowRight } from "@/components/ui/Primitives";
import { StartProjectLink } from "@/components/enquiry/StartProjectLink";
import { Route, RouteGlyph } from "@/components/home/Route";
import { SignalField } from "@/components/home/SignalField";
import styles from "@/components/home/Home.module.css";

export const metadata: Metadata = pageMetadata({
  title: `${site.name} — Websites, follow-up and business tools`,
  description: site.shortDescription,
  path: "/",
  bareTitle: true,
});

const clientWork = workItems.filter((w) => w.category === "client-work");
const otherWork = workItems.filter((w) => w.category !== "client-work");
const categoryLabel = (id: string) => workCategories.find((c) => c.id === id)?.label ?? id;

/** The principles a buyer most needs to hear before getting in touch. */
const PROMISES = ["No invented proof", "Your team stays in charge", "You own it", "We will say no"];
const promises = PRINCIPLES.filter((p) => PROMISES.includes(p.title));

/**
 * THE HOMEPAGE: what we do, what changes, proof, how, then the ask.
 *
 * Every word is real HTML in document order. The route is the one moving
 * thing on the page; with scripts off or motion reduced it is a still
 * diagram and the page reads top to bottom.
 */
export default function HomePage() {
  const answers = faqsFor("home");

  const structuredData = graph([
    webPageSchema({ path: "/", name: `${site.name} — ${site.tagline}`, description: site.shortDescription }),
    ...services.map((service) => serviceSchema(service)),
    faqSchema(answers),
  ]);

  return (
    <>
      {/* ── OPENING ─────────────────────────────────────────────────────── */}
      <section id="opening" data-chapter="opening" aria-labelledby="opening-heading" className={styles.hero}>
        <SignalField className={styles.field} />
        <div className={`shell ${styles.heroGrid}`}>
          <Reveal>
            <p className={styles.kicker}>Websites, follow-up and AI assistants for growing businesses</p>
            <h1 id="opening-heading" className={styles.title}>
              <span>More enquiries.</span> <span>Faster replies.</span> <span>Less admin.</span>
            </h1>
          </Reveal>
          <Reveal className={styles.heroBody} delay={120}>
            <p className={styles.lede}>
              VelaBuilt builds the website your customers find, and the systems behind it that answer,
              follow up and keep track. More of the people who find you get in touch, fewer of them slip
              away, and your team spends less time chasing.
            </p>
            <div className={styles.actions}>
              <StartProjectLink variant="primary" withArrow={false}>Start a project</StartProjectLink>
              <Link href="#work" className="btn">See our work</Link>
            </div>
          </Reveal>
          <Reveal className={styles.routeSlot} delay={240}>
            <Route />
          </Reveal>
        </div>
      </section>

      {/* ── WHAT WE BUILD ───────────────────────────────────────────────── */}
      <section id="services" data-chapter="services" aria-labelledby="services-heading" className={styles.section}>
        <div className="shell">
          <Reveal className={styles.intro}>
            <h2 id="services-heading" className="display-lg">Everything between a search and a booked job.</h2>
            <p className={styles.introBody}>
              Five pieces of work, each aimed at a point where businesses commonly lose customers or
              time. Start with the one that hurts most, or let them work together.
            </p>
          </Reveal>
          <ul className={styles.services}>
            {routeOrder.map((slug) => {
              const s = getService(slug);
              return (
                <li key={slug} className={styles.serviceRow}>
                  <div className={styles.serviceMeta}>
                    <p className={styles.serviceName}>{s.shortName}</p>
                    <RouteGlyph lit={serviceStations[slug]} />
                  </div>
                  <h3 className={`display-md ${styles.serviceHeading}`}>{s.chapterHeading}</h3>
                  <div className={styles.serviceBody}>
                    <p>{s.summary}</p>
                    <Link href={`/${slug}`} className={styles.textLink}>
                      More about {s.shortName.toLowerCase()}
                      <ArrowRight />
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* ── WORK ────────────────────────────────────────────────────────── */}
      <section id="work" data-chapter="work" aria-labelledby="work-heading" className={styles.section}>
        <div className="shell">
          <Reveal className={styles.intro}>
            <h2 id="work-heading" className="display-lg">Delivered work.</h2>
            <p className={styles.introBody}>
              Real projects, published with each client’s permission. Everything else we show is labelled
              for what it is.
            </p>
          </Reveal>

          <div className={styles.cases}>
            {clientWork.map((w) => (
              <article key={w.slug} className={styles.case} aria-labelledby={`case-${w.slug}`}>
                <Link href={w.href ?? "/work"} className={styles.caseImage} tabIndex={-1} aria-hidden="true">
                  <Image
                    src={`/work/${w.slug}/desktop.webp`}
                    alt=""
                    width={1600}
                    height={1000}
                    sizes="(min-width: 1024px) 58vw, 100vw"
                  />
                </Link>
                <div className={styles.caseText}>
                  <p className="label">
                    <span className={styles.badge}>{categoryLabel(w.category)}</span> {w.context}
                  </p>
                  <h3 id={`case-${w.slug}`} className="display-md mt-4">{w.title}</h3>
                  <dl className={styles.caseFacts}>
                    <dt>The challenge</dt>
                    <dd>{w.problem}</dd>
                    <dt>What we built</dt>
                    <dd>{w.response}</dd>
                  </dl>
                  {w.priorToStudio ? (
                    <p className={styles.note}>Delivered by our founder before the VelaBuilt studio name existed.</p>
                  ) : null}
                  <div className={styles.caseLinks}>
                    {w.href ? (
                      <Link href={w.href} className={styles.textLink}>
                        Read the {w.title} case study
                        <ArrowRight />
                      </Link>
                    ) : null}
                    {w.liveUrl ? (
                      <a href={w.liveUrl} className={styles.textLink} target="_blank" rel="noopener noreferrer">
                        Visit the live site<span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    ) : null}
                  </div>
                </div>
              </article>
            ))}
          </div>

          <Reveal className={styles.more}>
            <h3 className="display-sm">Working examples and concepts</h3>
            <ul className={styles.moreList}>
              {otherWork.map((w) => (
                <li key={w.slug}>
                  <p className="label">{categoryLabel(w.category)}</p>
                  <p className={styles.moreTitle}>
                    {w.href ? <Link href={w.href}>{w.title}</Link> : w.title}
                  </p>
                  <p className={styles.moreBody}>{w.response}</p>
                </li>
              ))}
            </ul>
            <Link href="/work" className="btn mt-10">All work</Link>
          </Reveal>
        </div>
      </section>

      {/* ── HOW A PROJECT RUNS ──────────────────────────────────────────── */}
      <section id="approach" data-chapter="approach" aria-labelledby="approach-heading" className={styles.section}>
        <div className="shell">
          <Reveal className={styles.intro}>
            <h2 id="approach-heading" className="display-lg">How a project runs.</h2>
            <p className={styles.introBody}>
              We start with what is going wrong, not with a package. You see a working example before
              the whole thing is built, and you leave able to run it yourself.
            </p>
          </Reveal>
          <ol className={styles.steps}>
            {STAGES.map((stage, i) => (
              <li key={stage.title}>
                <span className={`mono ${styles.stepNo}`}>{String(i + 1).padStart(2, "0")}</span>
                <h3 className="display-sm">{stage.title}</h3>
                <p>{stage.body}</p>
              </li>
            ))}
          </ol>

          <div className={styles.promises}>
            <h3 className={`display-md ${styles.promisesHeading}`}>What you can count on.</h3>
            <dl>
              {promises.map((p) => (
                <div key={p.title}>
                  <dt>{p.title}</dt>
                  <dd>{p.body}</dd>
                </div>
              ))}
            </dl>
          </div>
          <Link href="/approach" className={`${styles.textLink} mt-10`}>
            Read our approach in full
            <ArrowRight />
          </Link>
        </div>
      </section>

      {/* ── PLAIN ANSWERS ───────────────────────────────────────────────── */}
      <section id="answers" data-chapter="answers" aria-labelledby="answers-heading" className={styles.section}>
        <div className="shell">
          <Reveal className="grid gap-8 lg:grid-cols-[1fr_1.6fr]">
            <h2 id="answers-heading" className="display-lg max-w-[12ch]">VelaBuilt, in plain terms.</h2>
            <div className="answers">
              {answers.map((a, i) => (
                <details key={a.question} name="answers" className="answers__row" open={i === 0}>
                  <summary className="display-sm">{a.question}</summary>
                  <p className="mt-2.5 max-w-[64ch] leading-relaxed text-[color:var(--color-ivory-dim)]">{a.answer}</p>
                </details>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── CONTACT ─────────────────────────────────────────────────────── */}
      <section id="contact" data-chapter="contact" aria-labelledby="contact-heading" className={styles.closing}>
        <div className="shell">
          <h2 id="contact-heading" className={styles.closingTitle}>Tell us what is not working.</h2>
          <div className={styles.closingBody}>
            <p>
              Four short questions. A person reads every enquiry and replies with an honest assessment,
              including when we are not the right people for it.
            </p>
            <div className={styles.actions}>
              <StartProjectLink variant="primary" withArrow={false}>Start a project</StartProjectLink>
              <a href={`mailto:${site.email}`} className="btn">Email {site.email}</a>
            </div>
          </div>
        </div>
      </section>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData }} />
    </>
  );
}
