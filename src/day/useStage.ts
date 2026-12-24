"use client";

import { useEffect, useRef, type RefObject } from "react";
import type { StageController, StageOptions } from "@/blocks/controller";

type Options = Omit<StageOptions, "canvas" | "root" | "box" | "onLost">;

export interface StageRefs {
  root: RefObject<HTMLDivElement | null>;
  box: RefObject<HTMLDivElement | null>;
  canvas: RefObject<HTMLCanvasElement | null>;
  ctl: RefObject<StageController | null>;
}

/**
 * Puts a name on a patch of ground. The renderer is a separate download,
 * fetched when the patch is about a screen away, so nothing below the fold
 * costs anything on arrival. Until then, and wherever WebGL is missing, the
 * same name stays painted on the ground as SVG (Painted.tsx). `onFlat` says so.
 */
export function useStage(
  sign: string,
  options: Options,
  onReady?: (c: StageController) => void | (() => void),
  onFlat?: () => void,
): StageRefs {
  const root = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const ctl = useRef<StageController | null>(null);
  const latest = useRef({ sign, options, onReady, onFlat });

  useEffect(() => {
    latest.current = { sign, options, onReady, onFlat };
    ctl.current?.setSign(sign);
  });

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let gone = false;
    let undo: void | (() => void);
    const clear = () => {
      undo?.();
      undo = undefined;
      ctl.current?.dispose();
      ctl.current = null;
      delete el.dataset.live;
    };
    const flat = () => {
      clear();
      el.dataset.flat = "";
      latest.current.onFlat?.();
    };
    const io = new IntersectionObserver(
      async ([e]) => {
        if (!e?.isIntersecting) return;
        io.disconnect();
        const part = await import("@/blocks/controller").catch(() => null);
        if (gone || !box.current || !canvas.current) return;
        if (!part) return flat();
        const { StageController: Controller } = part;
        const { options: o, onReady: ready } = latest.current;
        const c = new Controller({
          ...o,
          root: el,
          box: box.current,
          canvas: canvas.current,
          font: getComputedStyle(el).fontFamily,
          onDraw: () => {
            el.dataset.live = "";
            o.onDraw?.();
          },
          onLost: flat,
        });
        if (!c.ok) {
          c.dispose();
          return flat();
        }
        ctl.current = c;
        c.setSign(latest.current.sign);
        undo = ready?.(c);
      },
      { rootMargin: "70% 0px" },
    );
    io.observe(el);
    return () => {
      gone = true;
      io.disconnect();
      clear();
    };
  }, []);

  return { root, box, canvas, ctl };
}
