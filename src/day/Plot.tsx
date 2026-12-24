"use client";

import type { StageController } from "@/blocks/controller";
import { normalise } from "@/blocks/alphabet";
import { Painted } from "./Painted";
import { useStage } from "./useStage";
import type { HourKey } from "./light";

interface Props {
  sign: string;
  hour: HourKey;
  from: number;
  to: number;
  height?: number;
  lines?: number;
  align?: "left" | "center";
  stretch?: [number, number];
  build?: boolean;
  /** Proportions of the space, for the painted version. */
  wide: readonly [number, number];
  tall?: readonly [number, number];
  tallLines?: number;
  className?: string;
  children?: React.ReactNode;
  onReady?: (c: StageController) => void | (() => void);
}

/** A name standing on its own patch of ground. */
export function Plot({ sign, hour, from, to, height, lines = 3, align, stretch, build, wide, tall, tallLines, className = "", children, onReady }: Props) {
  const name = normalise(sign);
  const { root, box, canvas } = useStage(name, { hour, from, to, height, maxLines: lines, align, stretch, build }, onReady);
  return (
    <div ref={root} className={`plot ${className}`}>
      <canvas ref={canvas} aria-hidden="true" />
      <div ref={box} className="box">
        <Painted sign={name} wide={wide} tall={tall} tallLines={tallLines} maxLines={lines} align={align} stretch={stretch} />
      </div>
      {children}
    </div>
  );
}
