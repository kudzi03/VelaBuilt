"use client";

import Link from "next/link";
import { Ground } from "@/day/Ground";
import { site } from "@/content/site";

/** If a page breaks. Plain on purpose: the blocks may be what broke. */
export default function Broken({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <Ground hour="night" from={1274} to={1274} label="Something broke" id="top">
      <div className="wrap pad" role="alert">
        <h1 className="t2">Something broke at our end.</h1>
        <p className="lede measure">
          Try again. If it keeps happening, email us at <a href={`mailto:${site.email}`}>{site.email}</a> and we’ll answer there.
        </p>
        <p className="more">
          <button type="button" className="slab btn" onClick={retry}>
            Try again
          </button>
          <Link href="/">Go to the home page</Link>
          <Link href="/start">Start a project</Link>
        </p>
      </div>
    </Ground>
  );
}
