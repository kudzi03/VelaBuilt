import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/site/Page";
import { primaryNav } from "@/content/site";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Page not found",
  description: "There’s no page at this address. Go to the home page, see our work or start a project.",
  path: "/404",
  noIndex: true,
});

export default function NotFound() {
  return (
    <PageHead sign="Not here" title="There’s no page at this address." lede="It may have moved, or the link has a typo in it." hour="night" from={1274} to={1274}>
      <p className="more">
        <Link href="/" className="slab btn">
          Go to the home page
        </Link>
        {primaryNav.map((l) => (
          <Link key={l.href} href={l.href}>
            {l.label}
          </Link>
        ))}
      </p>
    </PageHead>
  );
}
