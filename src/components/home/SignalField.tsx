"use client";

import { useEffect, useRef } from "react";

/**
 * The hero ground: thousands of enquiry paths drifting across the page and
 * converging on one booked job. Generated from a fixed seed, so every visit
 * draws the same picture. On wide screens the paths converge on the route
 * diagram's "Booked" station. It draws itself in, 10ms of work per frame, then a
 * few sparks keep travelling the paths into "Booked".
 *
 * Decorative only (aria-hidden). Without JavaScript the hero is plain black;
 * under reduced motion the field appears at once and nothing travels.
 */

const STEP = 4; // px between path points

function makeNoise(seed: number) {
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  const perm = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [perm[i], perm[j]] = [perm[j]!, perm[i]!];
  }
  const p = [...perm, ...perm];
  const P = (i: number) => p[i]!;
  const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  const grad = (h: number, x: number, y: number) => (h & 1 ? x : -x) + (h & 2 ? y : -y);
  const noise = (x: number, y: number) => {
    const X = Math.floor(x) & 255, Y = Math.floor(y) & 255;
    x -= Math.floor(x); y -= Math.floor(y);
    const u = fade(x), v = fade(y), a = P(X) + Y, b = P(X + 1) + Y;
    return lerp(lerp(grad(P(a), x, y), grad(P(b), x - 1, y), u), lerp(grad(P(a + 1), x, y - 1), grad(P(b + 1), x - 1, y - 1), u), v);
  };
  const fbm = (x: number, y: number) => noise(x, y) * 0.6 + noise(x * 2.1, y * 2.1) * 0.28 + noise(x * 4.3, y * 4.3) * 0.12;
  return { rnd, fbm };
}

// Layout position inside `host`, ignoring transforms (entrance reveals are still moving at build time).
function place(el: HTMLElement, host: HTMLElement) {
  let x = 0, y = 0;
  for (let n: HTMLElement | null = el; n && n !== host; n = n.offsetParent as HTMLElement | null) {
    x += n.offsetLeft;
    y += n.offsetTop;
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}

export function SignalField({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const sparkRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    const spark = sparkRef.current;
    const sctx = spark?.getContext("2d");
    if (!canvas || !ctx || !spark || !sctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let generation = 0;
    let builtWidth = 0;
    let raf = 0;
    let onScreen = true;
    let routes: Float32Array[] = [];
    let sparks: { path: Float32Array; t: number; speed: number }[] = [];
    let dpr = 1;
    let disposed = false;

    const build = () => {
      const { width: w, height: h } = canvas.getBoundingClientRect();
      if (!w || !h) return;
      const gen = ++generation;
      builtWidth = w;
      const mobile = w < 820;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      cancelAnimationFrame(raf);
      sparks = [];
      canvas.width = spark.width = Math.round(w * dpr);
      canvas.height = spark.height = Math.round(h * dpr);
      // Paths are drawn once onto this canvas and never redrawn; sparks live on
      // their own transparent layer. Under reduced motion the field stays hidden
      // until the picture is complete.
      canvas.style.opacity = reduce ? "0" : "";
      const o = ctx;
      o.setTransform(dpr, 0, 0, dpr, 0, 0);

      const { rnd, fbm } = makeNoise(7);
      const host = canvas.parentElement;
      const markerEl = host?.querySelector<HTMLElement>('[data-station="booked"] [data-marker]');
      const booked = markerEl && host ? place(markerEl, host) : null;
      const onRoute = !mobile && !!booked?.w;
      const tx = onRoute ? booked!.x + booked!.w / 2 : w * 0.8;
      const ty = onRoute ? booked!.y + booked!.h / 2 : Math.min(h * 0.4, 600);
      const count = mobile ? 1400 : Math.round(Math.min(6500, Math.max(2500, (5200 * w * h) / (1440 * 900))));
      const reach = Math.hypot(w, h) / STEP;
      const collected: Float32Array[] = [];
      const buf = new Float32Array(Math.ceil(reach) * 2 + 4); // one buffer, no per-path garbage
      o.lineWidth = 0.7;

      const drawPath = () => {
        let px = rnd() * w * 0.9 - 60, py = rnd() * h * 1.1 - 40;
        let n = 0;
        buf[n++] = px;
        buf[n++] = py;
        o.beginPath();
        o.moveTo(px, py);
        for (let i = 0; i < reach; i++) {
          const dx = tx - px, dy = ty - py, dist = Math.hypot(dx, dy);
          if (dist < 6) break;
          const a = fbm(px / 300, py / 300) * Math.PI * 3;
          const pull = Math.min(1, 180 / dist) + 0.35;
          const vx = Math.cos(a) * 0.9 + (dx / dist) * pull, vy = Math.sin(a) * 0.9 + (dy / dist) * pull;
          const m = Math.hypot(vx, vy);
          px += (vx / m) * STEP;
          py += (vy / m) * STEP;
          o.lineTo(px, py);
          buf[n++] = px;
          buf[n++] = py;
        }
        const arrived = Math.hypot(tx - px, ty - py) < 10;
        o.strokeStyle = arrived ? "rgba(212,184,138,0.075)" : "rgba(241,235,223,0.03)";
        o.stroke();
        if (arrived && n > 120 && collected.length < 80) collected.push(buf.slice(0, n));
      };

      const finish = () => {
        const g = o.createRadialGradient(tx, ty, 0, tx, ty, 140);
        g.addColorStop(0, "rgba(232,211,173,0.55)");
        g.addColorStop(0.15, "rgba(212,184,138,0.18)");
        g.addColorStop(1, "rgba(212,184,138,0)");
        o.fillStyle = g;
        o.fillRect(tx - 150, ty - 150, 300, 300);
        if (!onRoute) {
          o.fillStyle = "#f1ebdf";
          o.beginPath();
          o.arc(tx, ty, 3, 0, Math.PI * 2);
          o.fill();
        }
        // Legibility scrims are CSS (Home.module.css), so the GPU composites them.
        canvas.style.opacity = "";
        routes = collected;
        sparks = reduce || !routes.length ? [] : Array.from({ length: mobile ? 10 : 22 }, () => spawn(true));
        present();
        loop();
      };

      // Draw in slices so the main thread stays free; the slices are the hero's arrival.
      let done = 0;
      const slice = () => {
        if (gen !== generation) return;
        const until = performance.now() + 10; // stay well inside one frame
        do {
          drawPath();
          done++;
        } while (done < count && performance.now() < until);
        if (done < count) requestAnimationFrame(slice);
        else finish();
      };
      requestAnimationFrame(slice);
    };

    const spawn = (scatter = false) => {
      const path = routes[Math.floor(Math.random() * routes.length)]!;
      const len = path.length / 2;
      return { path, t: scatter ? Math.random() * len : 0, speed: 0.55 + Math.random() * 0.6 };
    };

    const present = () => {
      const ctx = sctx;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, spark.width, spark.height);
      if (!sparks.length) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineCap = "round";
      for (const s of sparks) {
        const len = s.path.length / 2;
        const head = Math.floor(s.t);
        const tail = Math.max(0, head - 16);
        const alpha = Math.min(1, s.t / 20, (len - s.t) / 12);
        ctx.beginPath();
        ctx.moveTo(s.path[tail * 2]!, s.path[tail * 2 + 1]!);
        for (let i = tail + 1; i <= head; i++) ctx.lineTo(s.path[i * 2]!, s.path[i * 2 + 1]!);
        ctx.strokeStyle = `rgba(232,211,173,${0.55 * alpha})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.fillStyle = `rgba(250,244,232,${0.9 * alpha})`;
        ctx.beginPath();
        ctx.arc(s.path[head * 2]!, s.path[head * 2 + 1]!, 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const loop = () => {
      cancelAnimationFrame(raf);
      if (!sparks.length || !onScreen || document.hidden) return;
      const tick = () => {
        for (let i = 0; i < sparks.length; i++) {
          const s = sparks[i]!;
          s.t += s.speed;
          if (s.t >= s.path.length / 2 - 1) sparks[i] = spawn();
        }
        present();
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };

    let resizeTimer = 0;
    const ro = new ResizeObserver(() => {
      // Height-only changes (a mobile address bar) keep the drawing.
      if (Math.abs(canvas.getBoundingClientRect().width - builtWidth) < 40) return;
      clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(build, 200);
    });
    const io = new IntersectionObserver(([e]) => {
      onScreen = !!e?.isIntersecting;
      if (onScreen) loop();
      else cancelAnimationFrame(raf);
    });
    const onVisibility = () => (document.hidden ? cancelAnimationFrame(raf) : loop());

    document.fonts.ready.then(() => {
      if (disposed) return;
      build();
      ro.observe(canvas);
      io.observe(canvas);
      document.addEventListener("visibilitychange", onVisibility);
    });

    return () => {
      disposed = true;
      generation++;
      cancelAnimationFrame(raf);
      clearTimeout(resizeTimer);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <>
      <canvas ref={ref} className={className} aria-hidden="true" />
      <canvas ref={sparkRef} className={className} aria-hidden="true" />
    </>
  );
}
