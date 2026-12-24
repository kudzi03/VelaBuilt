"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import css from "./RestaurantDemo.module.css";

/*
 * A restaurant that doesn't exist, with its own colours: the dusk in its
 * windows, the fire, the walnut of the tables. Nothing here is stored or sent.
 */

const MENU = [
  {
    course: "To start",
    dishes: [
      { name: "Bread, still warm", with: "Cultured butter, smoked salt", price: 65, veg: true },
      { name: "Carrots from the fire", with: "Whipped tahini, herbs, toasted seeds", price: 95, veg: true },
      { name: "Burrata and late tomatoes", with: "Basil oil, sourdough, pepper", price: 125, veg: true },
    ],
  },
  {
    course: "From the fire",
    dishes: [
      { name: "Linefish", with: "Lemon butter, charred greens, new potatoes", price: 245, veg: false },
      { name: "Short rib, cooked since Sunday", with: "Potato purée, red wine, pearl onions", price: 285, veg: false },
      { name: "Squash and wild mushrooms", with: "Grains, sage, brown butter", price: 185, veg: true },
    ],
  },
  {
    course: "To finish",
    dishes: [
      { name: "Dark chocolate", with: "Olive oil, sea salt, cocoa crumb", price: 95, veg: true },
      { name: "A pear, roasted slowly", with: "Vanilla cream, honey, almonds", price: 85, veg: true },
      { name: "Coffee", with: "And a small almond biscuit", price: 40, veg: true },
    ],
  },
];

const GUESTS = ["two", "three", "four", "six"];
const DAYS = ["Wednesday", "Thursday", "Friday", "Saturday"];
const TIMES = ["18:00", "19:00", "20:00"];

/** Everyone else on the invented evening. */
const BOOK = [
  { time: "18:00", who: "Naledi", table: "table for four" },
  { time: "18:30", who: "Peter", table: "table for two, by the window" },
  { time: "19:30", who: "The Osmans", table: "table for six, a birthday" },
  { time: "20:15", who: "Grace", table: "table for three" },
];

interface Booking {
  guests: string;
  day: string;
  time: string;
}

/** What each side sees, and the press that moves the story on. */
const STAGES = [
  {
    when: "Straight away",
    text: (b: Booking) => `Thanks! We’ve got your request for ${b.guests} on ${b.day} at ${b.time}. We’ll check the tables and come right back to you.`,
    status: "New. Say yes?",
    next: "Say yes, as the restaurant",
  },
  {
    when: "Once they say yes",
    text: (b: Booking) => `You’re in. A table for ${b.guests}, ${b.day}, ${b.time}. Anything we should know? Allergies, a high chair, a birthday?`,
    status: "Confirmed",
    next: "Skip to the day before",
  },
  {
    when: "The day before",
    text: (b: Booking) => `See you tomorrow at ${b.time}. Need to change something? Reply here and a person will read it.`,
    status: "Reminded",
    next: "Skip to the morning after",
  },
  {
    when: "The morning after",
    text: () => "Thanks for coming last night. If you enjoyed it, a short review helps other people find us.",
    status: "Been once, thanked",
    next: "",
  },
];

function Arrival() {
  const video = useRef<HTMLVideoElement>(null);
  const scene = useRef<HTMLElement>(null);
  const [shot, setShot] = useState<"still" | "opening" | "walking" | "paused" | "seated" | "failed">("still");

  const walk = () => {
    const el = video.current;
    if (!el) return;
    if (shot === "walking") return el.pause();
    // The footage is only fetched once somebody asks to come in.
    if (shot === "still" || shot === "failed") {
      el.src = "/demo/ember/walkthrough.mp4";
      setShot("opening");
    }
    if (shot === "seated") el.currentTime = 0;
    // Pausing before it has loaded is a choice, not a failure.
    el.play().catch((err: Error) => err.name !== "AbortError" && setShot("failed"));
  };

  useEffect(() => {
    const el = video.current;
    const section = scene.current;
    if (!el || !section) return;
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) el.pause();
    });
    seen.observe(section);
    return () => seen.disconnect();
  }, []);

  const moving = shot === "walking" || shot === "paused" || shot === "seated";
  return (
    <section ref={scene} className={css.arrival} data-hour="night" data-from="1140" data-label="Ember & Grain" data-shot={shot} aria-labelledby="ember">
      <div className={css.room}>
        <Image src="/demo/ember/interior.webp" alt="The dining room at dusk: linen tables, low lamps and an open fire." fill sizes="(max-width: 760px) 1100px, 100vw" priority />
        <video
          ref={video}
          muted
          playsInline
          preload="none"
          aria-hidden="true"
          data-on={moving || undefined}
          onPlaying={() => setShot("walking")}
          onPause={(e) => setShot(e.currentTarget.ended ? "seated" : "paused")}
          onEnded={() => setShot("seated")}
          onError={() => setShot("failed")}
        />
      </div>
      <p className={css.made}>This restaurant doesn’t exist. We made it up to show what we’d do with one.</p>
      <div className={css.name}>
        <h1 id="ember">Ember &amp; Grain</h1>
        <div className={css.door}>
          <p>{shot === "seated" ? "Your table’s by the fire." : "Dinner, cooked over fire."}</p>
          <button type="button" className={css.press} onClick={walk}>
            {{ still: "Walk in", opening: "Opening the door", walking: "Pause", paused: "Keep walking", seated: "Walk in again", failed: "Try the door again" }[shot]}
          </button>
          <a href="#menu">See the menu</a>
          <a href="#book">Book a table</a>
        </div>
        <p role="status" className={css.failed}>
          {shot === "failed" && "The film didn’t load. The menu and the tables are still here."}
        </p>
      </div>
    </section>
  );
}

function Menu() {
  const [veg, setVeg] = useState(false);
  return (
    <section id="menu" className={css.menu} data-hour="night" data-from="1160" data-label="The menu" aria-labelledby="menu-title">
      <div className={css.menuHead}>
        <h2 id="menu-title">Tonight</h2>
        <label className={css.veg}>
          <input type="checkbox" checked={veg} onChange={(e) => setVeg(e.target.checked)} />
          <span>Only vegetarian</span>
        </label>
      </div>
      <div className={css.courses} data-veg={veg || undefined}>
        {MENU.map((c) => (
          <section key={c.course}>
            <h3>{c.course}</h3>
            <ul className={css.dishes}>
              {c.dishes.map((d) => (
                <li key={d.name} data-meat={!d.veg || undefined} aria-hidden={(veg && !d.veg) || undefined}>
                  <h4>{d.name}</h4>
                  <span className={css.price}>R{d.price}</span>
                  <p>{d.with}</p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <div className={css.plate}>
        <Image src="/demo/ember/table.webp" alt="Fire-roasted carrots on whipped tahini, with bread beside them on a walnut table." fill sizes="100vw" />
      </div>
    </section>
  );
}

function Pick({ label, name, options, first }: { label: string; name: keyof Booking; options: string[]; first: string }) {
  return (
    <select name={name} aria-label={label} defaultValue={first} className={css.pick}>
      {options.map((o) => (
        <option key={o}>{o}</option>
      ))}
    </select>
  );
}

function Book() {
  const [booking, setBooking] = useState<Booking | null>(null);
  const [stage, setStage] = useState(0);
  const after = useRef<HTMLHeadingElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const now = STAGES[stage]!;

  const ask = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBooking({ guests: String(f.get("guests")), day: String(f.get("day")), time: String(f.get("time")) });
    setStage(0);
    requestAnimationFrame(() => after.current?.focus());
  };

  const again = () => {
    setBooking(null);
    form.current?.querySelector("select")?.focus();
  };

  const rows = booking && [...BOOK, { time: booking.time, who: "You", table: `table for ${booking.guests}` }].sort((a, b) => a.time.localeCompare(b.time));

  return (
    <section id="book" className={css.book} data-hour="sunset" data-from="1200" data-label="Book a table" aria-labelledby="book-title">
      <h2 id="book-title" className="sr">
        Book a table
      </h2>
      <form ref={form} onSubmit={ask} className={css.ask}>
        <p>
          A table for <Pick label="How many people" name="guests" options={GUESTS} first="two" /> on{" "}
          <Pick label="Which day" name="day" options={DAYS} first="Friday" /> at <Pick label="What time" name="time" options={TIMES} first="19:00" />
        </p>
        <button type="submit" className={css.press}>
          {booking ? "Ask again" : "Ask for the table"}
        </button>
        <noscript>
          <p className={css.quiet}>Trying the booking needs JavaScript. The rest of this page works without it.</p>
        </noscript>
      </form>

      {booking && rows && (
        <div className={css.after}>
          <h3 ref={after} tabIndex={-1}>
            Now watch both sides of it.
          </h3>
          <div className={css.sides}>
            <section aria-labelledby="side-you">
              <h4 id="side-you">Your phone</h4>
              <ol className={css.thread} aria-live="polite">
                {STAGES.slice(0, stage + 1).map((s) => (
                  <li key={s.when}>
                    <span>{s.when}</span>
                    <p>{s.text(booking)}</p>
                  </li>
                ))}
              </ol>
            </section>
            <section aria-labelledby="side-them">
              <h4 id="side-them">The restaurant’s book, {booking.day}</h4>
              <ul className={css.rows}>
                {rows.map((r) => (
                  <li key={r.who} data-you={r.who === "You" || undefined}>
                    <b>{r.time}</b>
                    <span>
                      {r.who}, {r.table}
                    </span>
                    {r.who === "You" && <em>{now.status}</em>}
                  </li>
                ))}
              </ul>
              {!now.next && <p className={css.end}>That’s all of it. Nobody had to remember a thing, and a person still said yes.</p>}
              <button type="button" className={css.press} onClick={() => (now.next ? setStage(stage + 1) : again())}>
                {now.next || "Try another night"}
              </button>
            </section>
          </div>
          <p className={css.quiet}>Pretend messages, pretend names. What you choose here isn’t saved or sent.</p>
        </div>
      )}
    </section>
  );
}

export function RestaurantDemo() {
  return (
    <div className={css.demo} data-demo="ember-and-grain">
      <Arrival />
      <Menu />
      <Book />
      <section className={css.real} data-hour="night" data-from="1290" data-label="For a real restaurant" aria-labelledby="real-title">
        <h2 id="real-title">Yours would have real food in it.</h2>
        <div>
          <p>
            Your photos, your menu, your tables. Bookings land in one place, somebody at the restaurant says yes, and the reminders go out on
            their own. It works the same way for a salon, a workshop or a clinic.
          </p>
          <p className={css.go}>
            <Link href="/start?focus=website" className={css.press}>
              Talk about yours
            </Link>
            <Link href="/work">Back to our work</Link>
          </p>
          <p className={css.quiet}>The pictures and the short film were made with AI, for this example.</p>
        </div>
      </section>
    </div>
  );
}

