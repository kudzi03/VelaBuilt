"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { FOCUS_OPTIONS, focusLabel, type Focus } from "@/content/enquiry-flow";
import { site } from "@/content/site";
import { useVisit } from "@/day/store";
import { track } from "@/lib/analytics";
import { FORM_FIELDS } from "@/lib/enquiry/form";
import { enquiryMailtoHref } from "@/lib/enquiry/format";
import css from "./StartForm.module.css";

/** Close enough to the server’s check to catch a typo here first. */
const EMAIL = "[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}";

type Faults = Partial<Record<"focus" | "name" | "email" | "consent", string>>;

interface Props {
  focus?: Focus;
  /** When the server handed this visitor the form. Only the no-script route needs it. */
  renderedAt?: number;
}

/**
 * One plain form. Without scripts it posts to the same address and the server
 * answers with a page. With them it stays put, and keeps every word if
 * sending fails.
 */
export function StartForm({ focus: given, renderedAt }: Props) {
  const visit = useVisit();
  const [picked, setPicked] = useState<Focus | undefined>(given);
  const [company, setCompany] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [faults, setFaults] = useState<Faults>({});
  const [state, setState] = useState<"ready" | "sending" | "failed" | "sent">("ready");
  const [problem, setProblem] = useState("");
  const [mail, setMail] = useState("");
  const [done, setDone] = useState<{ reference: string | null; email: string } | null>(null);
  const began = useRef(0);
  const form = useRef<HTMLFormElement>(null);
  const thanks = useRef<HTMLDivElement>(null);

  // What they tried on the way down is a fair guess at what they need.
  const focus = picked ?? visit.tried.at(-1);

  useEffect(() => {
    began.current = Date.now();
  }, []);
  useEffect(() => {
    if (state === "sent") thanks.current?.focus();
  }, [state]);

  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const text = (k: string) => String(data.get(k) ?? "").trim();
    const found: Faults = {};
    if (!focus) found.focus = "Pick one, even if it’s the last one.";
    if (text("name").length < 2) found.name = "We need a name to write back to.";
    if (!new RegExp(`^${EMAIL}$`).test(text("email"))) found.email = "That doesn’t look like an email address. Check it for typos.";
    if (!data.has("consent")) found.consent = "Tick this so we’re allowed to reply.";
    setFaults(found);
    const first = (["focus", "name", "email", "consent"] as const).find((k) => found[k]);
    if (first || !focus) {
      form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    const draft = {
      focus,
      answers: { focus: [focus] },
      name: text("name"),
      email: text("email"),
      company: text("company") || undefined,
      website: text("website") || undefined,
      message: text("message") || undefined,
    };
    const fail = (why: string) => {
      setProblem(why);
      setMail(enquiryMailtoHref(draft));
      setState("failed");
    };

    setState("sending");
    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...draft, consent: true, hp: text(FORM_FIELDS.honeypot), elapsedMs: began.current ? Date.now() - began.current : 0 }),
      });
      const body = (await res.json().catch(() => null)) as { message?: string; reference?: string } | null;
      if (!res.ok) {
        track("enquiry_error", { enquiry_focus: focus, status: res.status });
        return fail(body?.message ?? "Something went wrong at our end.");
      }
      track("generate_lead", { enquiry_focus: focus, method: "enquiry_form" });
      setDone({ reference: body?.reference ?? null, email: draft.email });
      setState("sent");
    } catch {
      fail("It didn’t get through. Your connection may have dropped.");
    }
  }

  if (done) return <Sent ref={thanks} reference={done.reference} email={done.email} />;

  return (
    <form ref={form} className={css.form} method="post" action="/api/enquiry" onSubmit={send} noValidate>
      <fieldset>
        <legend className="legend">What do you need most?</legend>
        <div className="chips">
          {FOCUS_OPTIONS.map((f) => (
            <label key={f} className="chip">
              <input
                type="radio"
                name="focus"
                value={f}
                required
                checked={focus === f}
                aria-describedby={faults.focus ? "fault-focus" : undefined}
                onChange={() => setPicked(f)}
              />
              <span>{focusLabel[f]}</span>
            </label>
          ))}
        </div>
        <Fault id="focus" text={faults.focus} />
      </fieldset>

      <label className="field">
        <span>What’s going on?</span>
        <textarea
          className="well"
          name="message"
          maxLength={2000}
          rows={5}
          value={message ?? visit.notes.join("\n")}
          onChange={(e) => setMessage(e.target.value)}
        />
      </label>

      <div className={css.pair}>
        <div>
          <label className="field">
            <span>Your name</span>
            <input
              className="well"
              name="name"
              autoComplete="name"
              required
              minLength={2}
              maxLength={80}
              aria-invalid={!!faults.name}
              aria-describedby={faults.name ? "fault-name" : undefined}
            />
          </label>
          <Fault id="name" text={faults.name} />
        </div>
        <div>
          <label className="field">
            <span>Email</span>
            <input
              className="well"
              type="email"
              name="email"
              autoComplete="email"
              required
              pattern={EMAIL}
              maxLength={160}
              aria-invalid={!!faults.email}
              aria-describedby={faults.email ? "fault-email" : undefined}
            />
          </label>
          <Fault id="email" text={faults.email} />
        </div>
        <label className="field">
          <span>
            Business name <em>(optional)</em>
          </span>
          <input
            className="well"
            name="company"
            autoComplete="organization"
            maxLength={120}
            value={company ?? visit.own}
            onChange={(e) => setCompany(e.target.value)}
          />
        </label>
        <label className="field">
          <span>
            Website, if you have one <em>(optional)</em>
          </span>
          <input className="well" name="website" autoComplete="url" inputMode="url" maxLength={200} />
        </label>
      </div>

      <div className={css.trap} aria-hidden="true">
        <label>
          Role
          <input name={FORM_FIELDS.honeypot} tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {renderedAt ? <input type="hidden" name={FORM_FIELDS.renderedAt} value={renderedAt} /> : null}

      <div>
        <label className={css.consent}>
          <input
            type="checkbox"
            name={FORM_FIELDS.consent}
            value="yes"
            required
            aria-invalid={!!faults.consent}
            aria-describedby={faults.consent ? "fault-consent" : undefined}
          />
          <i aria-hidden="true" />
          <span>
            You can use these details to reply to me. <Link href="/privacy">Privacy</Link>
          </span>
        </label>
        <Fault id="consent" text={faults.consent} />
      </div>

      <div className={css.end}>
        <button type="submit" className="slab btn" data-main="" aria-disabled={state === "sending"} onClick={(e) => state === "sending" && e.preventDefault()}>
          {state === "sending" ? "Sending" : "Send it"}
        </button>
        <p className="small">
          Rather write an email? <a href={`mailto:${site.email}`}>{site.email}</a>
        </p>
      </div>

      <div role="alert">
        {state === "failed" && (
          <div className={`slab ${css.failed}`}>
            <p className="t3">That didn’t send.</p>
            <p>{problem} Everything you wrote is still here. Try again, or send it from your own email.</p>
            <a className="slab btn" href={mail}>
              Open it as an email
            </a>
          </div>
        )}
      </div>
    </form>
  );
}

function Fault({ id, text }: { id: string; text?: string }) {
  return text ? (
    <p className="fault" id={`fault-${id}`}>
      {text}
    </p>
  ) : null;
}

/** Also shown by the server, to someone who sent the form without scripts. */
export function Sent({ reference, email, ref }: { reference: string | null; email?: string; ref?: React.Ref<HTMLDivElement> }) {
  return (
    <div className={`slab ${css.sent}`} ref={ref} tabIndex={-1}>
      <p className="t2">Got it.</p>
      <p>A person will read it and reply{email ? ` to ${email}` : " by email"}.</p>
      {reference && (
        <p>
          If you need to mention it, it’s number <b>{reference}</b>.
        </p>
      )}
      {site.bookingUrl && (
        <p>
          <a href={site.bookingUrl}>Pick a time to talk</a>
        </p>
      )}
    </div>
  );
}
