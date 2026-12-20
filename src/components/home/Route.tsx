import { stations, type StationId } from "@/content/route";
import styles from "./Route.module.css";

/**
 * The homepage signature: one enquiry travelling a single champagne line
 * through six stations. Real HTML (an ordered list) with CSS drawing the
 * line, so it reads correctly without styles, scripts or motion. The pulse
 * and the station lights share one clock, so they stay in step without
 * JavaScript. Under reduced motion it is a still diagram.
 */
export function Route() {
  return (
    <figure className={styles.route} aria-labelledby="route-caption">
      <figcaption id="route-caption" className={styles.caption}>
        One enquiry, from a first search to a booked job. What we build at each step:
      </figcaption>
      <div className={styles.track}>
        <ol className={styles.line}>
          {stations.map((s, i) => (
            <li key={s.id} data-station={s.id} className={styles.station} style={{ "--i": i } as React.CSSProperties}>
              <span className={styles.marker} data-marker aria-hidden="true" />
              <span className={`mono ${styles.name}`}>{s.name}</span>
              <span className={styles.built}>{s.built}</span>
            </li>
          ))}
        </ol>
        <span className={styles.pulse} aria-hidden="true" />
      </div>
    </figure>
  );
}

/** The route in miniature, with the stations a service covers lit. */
export function RouteGlyph({ lit }: { readonly lit: readonly StationId[] }) {
  const names = stations.filter((s) => lit.includes(s.id)).map((s) => s.name.toLowerCase());
  return (
    <span className={styles.glyph}>
      <span className="sr-only">Covers: {names.join(" and ")}</span>
      {stations.map((s) => (
        <span key={s.id} aria-hidden="true" data-lit={lit.includes(s.id) || undefined} />
      ))}
    </span>
  );
}
