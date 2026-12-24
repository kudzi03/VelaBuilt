"use client";

import { useEffect, useState } from "react";

let arrived = false;

/** Between pages, the shadow of something large passes over. Never on arrival. */
export default function Template({ children }: { children: React.ReactNode }) {
  const [passing, setPassing] = useState(arrived);
  useEffect(() => {
    arrived = true;
  }, []);
  return (
    <>
      {children}
      {passing && <div className="passing" aria-hidden="true" onAnimationEnd={() => setPassing(false)} />}
    </>
  );
}
