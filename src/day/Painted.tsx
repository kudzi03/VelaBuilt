import { hasGlyph, layout, svgPath, typeset, type LayoutOptions } from "@/blocks/alphabet";

interface Props extends LayoutOptions {
  sign: string;
  /** Rough shape of the space on a wide screen and on a phone. */
  wide: readonly [number, number];
  tall?: readonly [number, number];
  tallLines?: number;
}

/** One name as SVG path data, without any letters outside the alphabet. */
export function signPath(sign: string, w: number, h: number, opts?: LayoutOptions) {
  return layout(sign, w, h, opts)
    .letters.filter((l) => hasGlyph(l.ch))
    .map((l) => svgPath(l.ch, l.x, l.y, l.w, l.h))
    .join("");
}

/** A name painted flat on the ground. Works with no scripts at all. */
export function Painted({ sign, wide, tall, tallLines, ...opts }: Props) {
  const sizes = tall ? ([["wide", wide], ["tall", tall]] as const) : ([["both", wide]] as const);
  return sizes.map(([id, [w, h]]) => {
    const o = id === "tall" && tallLines ? { ...opts, maxLines: tallLines } : opts;
    return (
      <svg key={id} data-size={id} className="painted" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" aria-hidden="true">
        <path fillRule="evenodd" d={signPath(sign, w, h, o)} />
        {layout(sign, w, h, o)
          .letters.filter((l) => !hasGlyph(l.ch))
          .map((l) => (
            <text key={l.i} x={l.x} y={l.y + typeset(l).base} fontSize={typeset(l).size} fontWeight={900} textLength={l.w} lengthAdjust="spacingAndGlyphs">
              {l.ch}
            </text>
          ))}
      </svg>
    );
  });
}

/** The same alphabet at reading size, for logos and labels. */
export function Lettering({ sign, className, title }: { sign: string; className?: string; title?: string }) {
  const l = layout(sign, 4000, 100, { maxLines: 1, stretch: [1, 1], tracking: 0.09 });
  return (
    <svg
      className={className}
      viewBox={`0 0 ${Math.ceil(l.w)} 100`}
      fill="currentColor"
      {...(title ? { role: "img", "aria-label": title } : { "aria-hidden": true })}
    >
      <path
        fillRule="evenodd"
        d={l.letters
          .filter((k) => hasGlyph(k.ch))
          .map((k) => svgPath(k.ch, k.x, k.y, k.w, k.h))
          .join("")}
      />
    </svg>
  );
}
