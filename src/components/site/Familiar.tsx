"use client";

import Link from "next/link";
import { toggleNote, useVisit } from "@/day/store";
import css from "./Familiar.module.css";

/** Tick what sounds like you. It is waiting in the message box if you get in touch. */
export function Familiar({ items, href }: { items: readonly string[]; href: string }) {
  const { notes } = useVisit();
  const any = items.some((i) => notes.includes(i));
  return (
    <div className={`wrap pad ${css.familiar}`}>
      <div className={css.head}>
        <h2 className="t2">Sound familiar?</h2>
        <p>Tick any that do.</p>
        <p role="status" className={css.next}>
          {any && (
            <>
              Noted. <Link href={href}>Send it to us</Link> and it’s already in your message.
            </>
          )}
        </p>
      </div>
      <ul className={css.list}>
        {items.map((text) => (
          <li key={text}>
            <label>
              <input type="checkbox" checked={notes.includes(text)} onChange={() => toggleNote(text)} />
              <i aria-hidden="true" />
              <span className="t3">{text}</span>
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
}
