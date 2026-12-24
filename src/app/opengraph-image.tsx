import { ImageResponse } from "next/og";
import { site } from "@/content/site";
import { HOURS, shadow, sunAt } from "@/day/light";
import { signPath } from "@/day/Painted";

/** The social card, drawn from the same alphabet and the same sun as the site. */

export const alt = "The words Your name here, standing up like buildings in early sunlight. VelaBuilt.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const H = HOURS.sunrise;

function sign() {
  const d = signPath("YOUR NAME HERE", 1064, 372, { maxLines: 2 });
  const s = shadow(sunAt(470));
  const tall = 26;
  const steps = (n: number, at: (t: number) => [number, number], fill: string) =>
    Array.from({ length: n }, (_, i) => {
      const [x, y] = at((n - i) / n);
      return `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" d="${d}" fill="${fill}" fill-rule="evenodd"/>`;
    }).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 470" width="1200" height="470"><g transform="translate(52 26)">${steps(
    30,
    (t) => [s.x * t * tall, tall + s.y * t * tall],
    H.shade,
  )}${steps(14, (t) => [0, t * tall], H.front)}<path d="${d}" fill="${H.top}" fill-rule="evenodd"/></g></svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: H.ground, color: H.ink, paddingTop: 22 }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- drawn by the image generator, never sent to a browser */}
        <img src={sign()} width={1200} height={470} alt="" />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", padding: "16px 68px 0", fontSize: 32, letterSpacing: -0.5 }}>
          <span>Websites, call answering and follow-up for service businesses</span>
          <span style={{ fontWeight: 700 }}>{site.name}</span>
        </div>
      </div>
    ),
    size,
  );
}
