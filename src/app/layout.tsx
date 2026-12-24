import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Analytics } from "@/components/site/Analytics";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { site } from "@/content/site";
import { BASE_URL } from "@/lib/seo";
import { graph, organizationSchema, webSiteSchema } from "@/lib/schema";
import "./globals.css";

/** One family, self-hosted (src/app/fonts). The large names are not a font: they are built. */
const archivo = localFont({
  src: [{ path: "./fonts/archivo-var.woff2", weight: "300 600", style: "normal" }],
  variable: "--font-archivo",
  display: "swap",
  preload: true,
  adjustFontFallback: "Arial",
  declarations: [{ prop: "font-stretch", value: "100% 125%" }],
});

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: { default: site.name, template: "%s" },
  description: site.shortDescription,
  applicationName: site.name,
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  publisher: site.name,
  formatDetection: { telephone: false, address: false, email: false },
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: site.name, locale: site.locale, url: site.url },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#f7b52c",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

const siteGraph = graph([organizationSchema(), webSiteSchema()]);

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-US" className={archivo.variable} suppressHydrationWarning>
      <head>
        {/* Before first paint, so the page without scripts can look finished too. */}
        <script dangerouslySetInnerHTML={{ __html: `document.documentElement.classList.add("js")` }} />
      </head>
      <body>
        <a href="#main" className="skip">
          Skip to content
        </a>
        <Header />
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <Footer />
        <Analytics />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: siteGraph }} />
      </body>
    </html>
  );
}
