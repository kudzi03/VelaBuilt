import type { Metadata } from "next";
import { Sent, StartForm } from "@/components/site/StartForm";
import { FOCUS_OPTIONS, type Focus } from "@/content/enquiry-flow";
import { services } from "@/content/services";
import { Ground } from "@/day/Ground";
import { formIssuedAt } from "@/lib/enquiry/form";
import { breadcrumbSchema, graph } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";
import { Next } from "@/scenes/Begin";
import css from "@/scenes/Begin.module.css";

export const metadata: Metadata = pageMetadata({
  title: "Start a project",
  description: "Tell VelaBuilt what’s going wrong with your website, your calls or your follow-up. A person reads it and writes back.",
  path: "/start",
});

/** Shape of `createReference()` in src/lib/enquiry/adapter.ts. */
const REFERENCE_PATTERN = /^VB-\d{4}-[0-9A-Z]{6}$/;

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

/**
 * The contact form as a page of its own. `?focus=` ticks the first answer for
 * someone arriving from a service. `?sent=` is where a form sent without
 * scripts lands once the server has accepted it.
 */
export default async function StartPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const asked = first(params.focus);
  const focus = FOCUS_OPTIONS.find((f): f is Focus => f === asked);
  const service = services.find((s) => s.focus === focus);
  const sent = first(params.sent);
  const reference = sent && REFERENCE_PATTERN.test(sent) ? sent : null;

  return (
    <>
      <Ground hour="sunrise" from={430} to={470} label="Start a project" id="top">
        <div className={`wrap ${css.grid} ${css.page}`}>
          <div className={css.words}>
            <h1 className="t2">What should be different?</h1>
            <p className="lede">
              {service
                ? `You were reading about ${service.nav.charAt(0).toLowerCase() + service.nav.slice(1)}, so we’ve picked that for you. Change it if it’s wrong. A person reads this and writes back.`
                : "A few lines is plenty. A person reads it and writes back. If we’re not the right people for it, we’ll say so."}
            </p>
            <Next />
          </div>
          {reference ? <Sent reference={reference} /> : <StartForm focus={focus} renderedAt={formIssuedAt()} />}
        </div>
      </Ground>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: graph([
            breadcrumbSchema([
              { name: "Home", path: "/" },
              { name: "Start a project", path: "/start" },
            ]),
          ]),
        }}
      />
    </>
  );
}
