"use client";

import { useEffect, useRef, useState } from "react";
import css from "./page.module.css";

/** Nothing downloads until someone asks for it. */
export function Film() {
  const video = useRef<HTMLVideoElement>(null);
  const [on, setOn] = useState(false);
  // It can only take focus once it has its controls.
  useEffect(() => {
    if (on) video.current?.focus();
  }, [on]);
  return (
    <div className={`slab ${css.screen}`} data-demo="film">
      <video ref={video} src="/work/the-dot/the-dot.mp4" poster="/work/the-dot/poster.webp" width={720} height={1280} preload="none" playsInline controls={on} aria-label="The Dot, a 30-second film" />
      {!on && (
        <button
          type="button"
          className="slab btn"
          onClick={() => {
            setOn(true);
            void video.current?.play();
          }}
        >
          Play the film
        </button>
      )}
    </div>
  );
}
