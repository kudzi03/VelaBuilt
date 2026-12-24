"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { primaryNav } from "@/content/site";
import { clock } from "@/day/light";
import { Monogram } from "./Monogram";
import css from "./Header.module.css";

interface Slice {
  el: HTMLElement;
  top: number;
  h: number;
  from: number;
  label: string;
}

/** Where on the screen "now" is read from. */
const LINE = 0.3;

/**
 * The bar takes the colour of whatever ground it is standing on. On the home
 * page the sun travels along its lower edge: it shows how far through the day
 * you are, and you can drag it.
 */
export function Header() {
  const path = usePathname();
  const home = path === "/";
  const bar = useRef<HTMLElement>(null);
  const time = useRef<HTMLSpanElement>(null);
  const sun = useRef<HTMLInputElement>(null);
  const ticks = useRef<HTMLSpanElement>(null);
  const menu = useRef<HTMLDialogElement>(null);
  const slices = useRef<Slice[]>([]);

  useEffect(() => {
    menu.current?.close();
    const el = bar.current;
    if (!el) return;
    let frame = 0;
    let on: HTMLElement | null = null;

    const read = () => {
      frame = 0;
      const list = slices.current;
      const y = scrollY;
      const under = list.findLast((s) => s.top <= y + 34) ?? list[0];
      if (under && under.el !== on) {
        on = under.el;
        const at = getComputedStyle(under.el);
        for (const v of ["--ground", "--shade", "--ink", "--top", "--top-ink", "--front"]) el.style.setProperty(v, at.getPropertyValue(v));
        el.dataset.hour = under.el.dataset.hour;
        document.querySelector('meta[name="theme-color"]')?.setAttribute("content", at.getPropertyValue("--ground").trim());
      }
      el.toggleAttribute("data-solid", y > 6);

      if (!sun.current || !list.length) return;
      const line = y + innerHeight * LINE;
      let i = list.findLastIndex((s) => s.top <= line);
      if (i < 0) i = 0;
      const now = list[i]!;
      const next = list[i + 1]?.from ?? now.from;
      const p = Math.min(1, Math.max(0, (line - now.top) / now.h));
      // The clock idles while there is something to read, then hurries on.
      const label = clock(now.from + (next - now.from) * p * p * p);
      if (time.current && time.current.textContent !== label) time.current.textContent = label;
      const max = document.documentElement.scrollHeight - innerHeight;
      if (document.activeElement !== sun.current || !sun.current.matches(":active")) sun.current.value = String(Math.round((y / Math.max(1, max)) * 1000));
      sun.current.style.setProperty("--at", String(y / Math.max(1, max)));
      sun.current.setAttribute("aria-valuetext", `${label}, ${now.label}`);
    };
    const ask = () => {
      frame ||= requestAnimationFrame(read);
    };
    const measure = () => {
      slices.current = [...document.querySelectorAll<HTMLElement>("[data-hour][data-from]")].map((s) => ({
        el: s,
        top: s.getBoundingClientRect().top + scrollY,
        h: s.offsetHeight,
        from: Number(s.dataset.from),
        label: s.dataset.label ?? "",
      }));
      on = null;
      const max = document.documentElement.scrollHeight - innerHeight;
      if (ticks.current) {
        ticks.current.replaceChildren(
          ...slices.current.slice(1).map((s) => {
            const t = document.createElement("i");
            t.style.left = `${(Math.min(s.top, max) / max) * 100}%`;
            return t;
          }),
        );
      }
      ask();
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    addEventListener("scroll", ask, { passive: true });
    return () => {
      ro.disconnect();
      removeEventListener("scroll", ask);
      cancelAnimationFrame(frame);
    };
  }, [path]);

  const drag = (v: number) => {
    scrollTo({ top: (v / 1000) * (document.documentElement.scrollHeight - innerHeight), behavior: "instant" });
  };

  const onKey = (e: React.KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowDown: 1, PageDown: 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1 }[e.key];
    const list = slices.current;
    if (!step && e.key !== "Home" && e.key !== "End") return;
    e.preventDefault();
    const at = list.findLastIndex((s) => s.top <= scrollY + innerHeight * LINE);
    const to = e.key === "Home" ? 0 : e.key === "End" ? list.length - 1 : Math.min(list.length - 1, Math.max(0, at + step!));
    scrollTo({ top: list[to]?.top ?? 0, behavior: "instant" });
  };

  return (
    <header ref={bar} className={css.bar}>
      <Link href="/" className={css.mark} aria-label="VelaBuilt, home">
        <Monogram className={css.vb} />
        <span>VelaBuilt</span>
      </Link>
      {home && (
        <span className={css.time} ref={time} aria-hidden="true">
          7:10 am
        </span>
      )}
      <nav className={css.nav} aria-label="Main">
        {primaryNav.map((l) => (
          <Link key={l.href} href={l.href} aria-current={path.startsWith(l.href) ? "page" : undefined}>
            {l.label}
          </Link>
        ))}
        <Link href="/start" className={`slab btn ${css.go}`} data-main="">
          Start a project
        </Link>
      </nav>
      <a
        href="#links"
        className={css.open}
        onClick={(e) => {
          e.preventDefault();
          menu.current?.showModal();
        }}
      >
        Menu
      </a>
      {home && (
        <div className={css.track}>
          <span ref={ticks} className={css.ticks} aria-hidden="true" />
          <input
            ref={sun}
            type="range"
            min={0}
            max={1000}
            defaultValue={0}
            aria-label="Move through the day"
            onInput={(e) => drag(Number(e.currentTarget.value))}
            onKeyDown={onKey}
          />
        </div>
      )}
      <dialog ref={menu} className={css.menu} aria-label="Menu" onClick={(e) => (e.target as Element).closest("a") && menu.current?.close()}>
        <button type="button" className={css.close} onClick={() => menu.current?.close()}>
          Close
        </button>
        <nav aria-label="Menu">
          {primaryNav.map((l) => (
            <Link key={l.href} href={l.href} className="t2">
              {l.label}
            </Link>
          ))}
          <Link href="/start" className="slab btn" data-main="">
            Start a project
          </Link>
        </nav>
      </dialog>
    </header>
  );
}
