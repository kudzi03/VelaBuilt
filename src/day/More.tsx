"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** The link under a demo. Left out when the demo is already on the page it leads to. */
export function More({ href, className, children }: { href: string; className?: string; children: React.ReactNode }) {
  if (usePathname() === href) return null;
  return (
    <p className={className}>
      <Link href={href}>{children}</Link>
    </p>
  );
}
