import { StartForm } from "@/components/site/StartForm";
import { faqsFor } from "@/content/faq";
import { Ground } from "@/day/Ground";
import css from "./Begin.module.css";

/** Seven the next morning. */
export function Begin() {
  return (
    <Ground hour="sunrise" from={1870} to={1900} label="Start a project" id="start">
      <div className={`wrap ${css.grid}`}>
        <div className={css.words}>
          <h2 className="t2">Tomorrow, 7:10. What should be different?</h2>
          <p className="lede">This is our contact form. A person reads it and writes back. If we’re not the right people for it, we’ll say so.</p>
          <Next />
        </div>
        <StartForm />
      </div>
      <div className={`wrap ${css.asks}`}>
        <h2 className="t3">Before you ask</h2>
        <div>
          {faqsFor("home").map((f) => (
            <details key={f.question} className="ask">
              <summary>{f.question}</summary>
              <p>{f.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </Ground>
  );
}

/** The three things that really happen next, in order. */
export function Next() {
  return (
    <ol className={css.next}>
      <li>We read it and reply by email.</li>
      <li>We have a short conversation about what’s going on.</li>
      <li>You get what we’ll do, what it costs and how long it takes, in writing, before we build anything.</li>
    </ol>
  );
}
