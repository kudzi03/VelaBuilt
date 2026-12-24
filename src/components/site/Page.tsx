import Link from "next/link";
import { getService, type Point, type ServiceSlug } from "@/content/services";
import type { FaqEntry } from "@/content/faq";
import { Ground } from "@/day/Ground";
import type { HourKey } from "@/day/light";
import { Plot } from "@/day/Plot";
import css from "./Page.module.css";

/** Pieces shared by every page that is not the home page. */

interface HeadProps {
  sign: string;
  title: string;
  lede: React.ReactNode;
  hour: HourKey;
  from: number;
  to: number;
  lines?: number;
  children?: React.ReactNode;
}

interface BandProps {
  sign: string;
  hour: HourKey;
  from: number;
  to: number;
  lines?: number;
  label: string;
  id: string;
  children: React.ReactNode;
}

/** One word, standing up, and then the plain title. */
export function PageHead({ sign, title, lede, hour, from, to, lines = 1, children }: HeadProps) {
  return (
    <Ground hour={hour} from={from} to={to} label={title} id="top">
      <Plot
        className={css.sign}
        sign={sign}
        hour={hour}
        from={from}
        to={to}
        height={0.36}
        lines={lines}
        stretch={[0.6, 2.1]}
        wide={lines > 1 ? [1160, 420] : [1160, 260]}
        tall={[350, lines > 1 ? 250 : 130]}
      />
      <div className={`wrap ${css.head}`} data-lines={lines}>
        <h1 className="t2">{title}</h1>
        <div>
          <p className="lede">{lede}</p>
          {children}
        </div>
      </div>
    </Ground>
  );
}

/** Things worth knowing, in two readable columns. */
export function Points({ items }: { items: readonly Point[] }) {
  return (
    <dl className={css.points}>
      {items.map((p) => (
        <div key={p.name}>
          <dt className="t3">{p.name}</dt>
          <dd>{p.body}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Numbered because they happen in this order. */
export function Steps({ items }: { items: readonly Point[] }) {
  return (
    <ol className={css.steps}>
      {items.map((p) => (
        <li key={p.name}>
          <h3 className="t3">{p.name}</h3>
          <p>{p.body}</p>
        </li>
      ))}
    </ol>
  );
}

export function Questions({ items, title }: { items: readonly FaqEntry[]; title: string }) {
  return (
    <div className={css.asks}>
      <h2 className="t2">{title}</h2>
      <div>
        {items.map((f) => (
          <details key={f.question} className="ask">
            <summary>{f.question}</summary>
            <p>{f.answer}</p>
          </details>
        ))}
      </div>
    </div>
  );
}

/** One job or one project, the full width of the page, in its own light. */
export function Band({ sign, hour, from, to, lines = 1, label, id, children }: BandProps) {
  return (
    <Ground hour={hour} from={from} to={to} label={label} id={id} className={css.band}>
      <Plot
        className={css.bandSign}
        sign={sign}
        hour={hour}
        from={from}
        to={to}
        height={0.38}
        lines={lines}
        align="left"
        stretch={[0.62, 1.9]}
        wide={[680, 300]}
        tall={[350, 150]}
      />
      <div className={css.bandWords}>{children}</div>
    </Ground>
  );
}

/** Plain writing: a heading on the left, what it means on the right. */
export function Read({ sections }: { sections: readonly { title: string; body: readonly React.ReactNode[] }[] }) {
  return (
    <Ground hour="noon" from={740} to={800} label="Details" id="read">
      <div className={`wrap pad ${css.read}`}>
        {sections.map((s) => (
          <section key={s.title}>
            <h2 className="t3">{s.title}</h2>
            <div>
              {s.body.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </section>
        ))}
      </div>
    </Ground>
  );
}

/** The way out of every page. */
export function Go({ text, label = "Start a project", href = "/start", also }: { text: string; label?: string; href?: string; also?: readonly ServiceSlug[] }) {
  return (
    <Ground hour="sunrise" from={430} to={480} label={label} id="go">
      <div className={`wrap pad ${css.go}`}>
        <p className="t2">{text}</p>
        <Link href={href} className={`slab btn ${css.big}`} data-main="">
          {label}
        </Link>
        {also && (
          <p className={css.also}>
            <span>Often goes with</span>
            {also.map((slug) => (
              <Link key={slug} href={`/${slug}`}>
                {getService(slug).nav}
              </Link>
            ))}
          </p>
        )}
      </div>
    </Ground>
  );
}
