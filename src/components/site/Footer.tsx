import Link from "next/link";
import { disclosures, footerNav, site } from "@/content/site";
import { Ground } from "@/day/Ground";
import { Plot } from "@/day/Plot";
import css from "./Footer.module.css";

export function Footer() {
  return (
    <footer>
      <Ground hour="midnight" from={1439} to={1439} label="The end of the page" id="links" className={css.foot}>
        <div className={`wrap ${css.links}`}>
          {footerNav.map((group) => (
            <nav key={group.heading} aria-label={group.heading}>
              <h2>{group.heading}</h2>
              <ul className={css.list}>
                {group.links.map((l) => (
                  <li key={l.href}>{l.href.startsWith("/") ? <Link href={l.href}>{l.label}</Link> : <a href={l.href}>{l.label}</a>}</li>
                ))}
              </ul>
            </nav>
          ))}
          <div className={`small ${css.plain}`}>
            {disclosures.map((d) => (
              <p key={d}>{d}</p>
            ))}
            <p>
              © {new Date().getFullYear()} {site.name}. <Link href="/privacy">Privacy</Link> <Link href="/cookies">Cookies</Link>
            </p>
          </div>
        </div>
        <Plot className={css.sign} sign="VelaBuilt" hour="midnight" from={1439} to={1439} height={0.3} lines={1} wide={[1200, 190]} />
      </Ground>
    </footer>
  );
}
