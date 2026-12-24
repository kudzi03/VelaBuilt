import { site, disclosures } from "@/content/site";
import { services } from "@/content/services";
import { faqsFor } from "@/content/faq";
import { works } from "@/content/work";

/**
 * /llms.txt — a plain-text summary for machine readers, generated from the
 * same content the pages render, so it cannot say anything the site does not.
 */
export const dynamic = "force-static";

export function GET() {
  const lines: string[] = [
    `# ${site.name}`,
    "",
    `> ${site.shortDescription}`,
    "",
    site.longDescription,
    "",
    "Every statement here is also stated in semantic HTML and structured data on the pages linked below.",
    "",
    "## What VelaBuilt builds",
    "",
    ...services.map(
      (s) =>
        `- [${s.name}](${site.url}/${s.slug}): ${s.summary} Includes: ${s.does.map((i) => i.name).join(", ")}.`,
    ),
    "",
    "## Work",
    "",
    ...works
      .filter((w) => w.kind === "client")
      .map((w) => `- [${w.title}](${site.url}${w.href}) (${w.label}): ${w.what}`),
    "- Only the projects above are client work. Every other business named on this site is an invented example.",
    "",
    "## Plain answers",
    "",
    ...faqsFor("home").flatMap((f) => [`### ${f.question}`, f.answer, ""]),
    "## What VelaBuilt does not claim",
    "",
    ...disclosures.map((d) => `- ${d}`),
    "",
    "## Contact",
    "",
    `- Email: ${site.email}`,
    `- Start a project: ${site.url}/start`,
    "",
  ];
  return new Response(lines.join("\n"), {
    headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" },
  });
}
