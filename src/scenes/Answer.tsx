"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { StageController } from "@/blocks/controller";
import { Ground } from "@/day/Ground";
import { hex } from "@/day/light";
import { More } from "@/day/More";
import { Painted } from "@/day/Painted";
import { Painting } from "@/day/painting";
import { markTried, useNamed } from "@/day/store";
import { useStage } from "@/day/useStage";
import css from "./Answer.module.css";

/**
 * alone     painting, nobody has called yet
 * ringing   the phone goes, with a roller in your hand
 * stopped   you put it down and answered
 * missed    you kept going
 * covered   the same morning, with somebody on the phones
 * booked    the call is dealt with
 */
type Phase = "alone" | "ringing" | "stopped" | "missed" | "covered" | "booked";

export function Answer() {
  const { sign, name, trade } = useNamed();
  const { call } = trade;
  const [phase, setPhase] = useState<Phase>("alone");
  const [said, setSaid] = useState(0);
  const paint = useRef<Painting | null>(null);
  const live = useRef(phase);
  const rangAt = useRef(0);
  const phone = useRef<HTMLDivElement>(null);
  // Pressed before the roofs have loaded still counts.
  const early = useRef(false);
  useEffect(() => {
    live.current = phase;
  }, [phase]);

  const onPaint = useCallback((covered: number) => {
    const now = live.current;
    if (now === "alone" && covered > 0.2) {
      rangAt.current = covered;
      setPhase("ringing");
      paint.current?.hold(true);
    } else if (now === "ringing" && covered > rangAt.current + 0.34) setPhase("missed");
  }, []);

  const ready = useCallback(
    (c: StageController) => {
      c.stage.state.paint = hex("#E23A26");
      const p = new Painting(c, onPaint);
      paint.current = p;
      if (early.current) setTimeout(() => p.auto(), 300);
      return () => {
        p.stop();
        paint.current = null;
      };
    },
    [onPaint],
  );

  const { root, box, canvas } = useStage(sign, { hour: "late", from: 625, to: 700, height: 0.4, cam: [0.42, 0.95, 1.5] }, ready);

  // A new name means clean roofs.
  const [forSign, setForSign] = useState(sign);
  if (forSign !== sign) {
    setForSign(sign);
    setPhase("alone");
    setSaid(0);
  }
  useEffect(() => paint.current?.clear(), [sign]);

  // Nobody lets it ring forever.
  useEffect(() => {
    if (phase !== "ringing") return;
    const t = setTimeout(() => {
      setPhase("missed");
      paint.current?.hold(false);
    }, 9000);
    return () => clearTimeout(t);
  }, [phase]);

  // The other call, handled while you work.
  useEffect(() => {
    if (phase !== "covered") return;
    const t = setTimeout(() => (said < call.lines.length ? setSaid(said + 1) : setPhase("booked")), said === 0 ? 900 : 1700);
    return () => clearTimeout(t);
  }, [phase, said, call.lines.length]);

  const point = (e: React.PointerEvent): [number, number] => {
    const r = root.current!.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  const down = useRef(false);

  const forMe = () => {
    if (paint.current) paint.current.auto();
    // No WebGL, no roofs to paint: go straight to the phone.
    else if (root.current?.dataset.flat !== undefined) setPhase("ringing");
    else early.current = true;
  };

  // Buttons on the phone come and go, so keep the keyboard where the news is.
  const choose = (next: Phase) => {
    setPhase(next);
    phone.current?.focus({ preventScroll: true });
  };

  const startCovered = () => {
    paint.current?.clear();
    setSaid(0);
    choose("covered");
    markTried("ai");
    paint.current?.auto();
  };

  const line = (text: string) => text.replaceAll("{name}", name);
  const last = call.lines[said - 1];
  const news = {
    alone: "",
    ringing: `${call.from} is calling. Stop and answer, or keep painting.`,
    stopped: "You got it.",
    missed: "Missed call.",
    covered: last ? `${last[0] === "caller" ? call.from : "Assistant"}: ${line(last[1])}` : "We’ve got this one.",
    booked: `Booked. ${call.booked}`,
  }[phase];

  return (
    <Ground hour="late" from={640} to={700} label="Answer the phone" id="answer">
      <div className={`wrap ${css.head}`}>
        <h2 className="t2">You do the job. We’ll get the phone.</h2>
        <div>
          <p className="lede">This morning’s job: paint the name. Drag across the roofs, and don’t mind the phone.</p>
        </div>
      </div>

      <div ref={root} className={`plot ${css.job}`} data-demo="call-answering" data-phase={phase}>
        <canvas
          ref={canvas}
          aria-hidden="true"
          className={css.roofs}
          onPointerDown={(e) => {
            if (e.button) return;
            down.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            paint.current?.hand(point(e));
          }}
          onPointerMove={(e) => {
            if (!down.current) return;
            const r = root.current!.getBoundingClientRect();
            const all = e.nativeEvent.getCoalescedEvents?.() ?? [];
            for (const k of all.length ? all : [e.nativeEvent]) paint.current?.hand([k.clientX - r.left, k.clientY - r.top]);
          }}
          onPointerUp={() => {
            down.current = false;
            paint.current?.hand(null);
          }}
          onPointerCancel={() => {
            down.current = false;
            paint.current?.hand(null);
          }}
        />
        <div ref={box} className={css.box}>
          <Painted sign={sign} wide={[860, 400]} tall={[350, 250]} align="left" />
        </div>

        <p className={css.help}>
          <button type="button" className="slab btn" onClick={forMe}>
            Paint it for me
          </button>
        </p>

        <p className="sr" role="status">
          {news}
        </p>
        <div ref={phone} tabIndex={-1} className={`slab ${css.phone}`} data-phase={phase}>
          {phase === "alone" && (
            <p className={css.idle}>
              <b>10:40 am</b>
              No calls yet.
            </p>
          )}
          {phase === "ringing" && (
            <>
              <p className={css.who}>{call.from} is calling</p>
              <p>And you’ve got a wet roller in your hand.</p>
              <div className={css.pick}>
                <button type="button" className="slab btn" data-main="" onClick={() => choose("stopped")}>
                  Stop and answer
                </button>
                <button
                  type="button"
                  className="slab btn"
                  onClick={() => {
                    choose("missed");
                    paint.current?.hold(false);
                  }}
                >
                  Keep painting
                </button>
              </div>
            </>
          )}
          {(phase === "stopped" || phase === "missed") && (
            <>
              <p className={css.who}>{phase === "missed" ? "Missed call" : "You got it"}</p>
              <p>
                {phase === "missed"
                  ? `That was ${call.from}, about ${call.job}. By now they’re calling the next ${trade.noun}.`
                  : `It was ${call.from}, about ${call.job}. Now the paint’s drying, and it’ll ring again before you’re done.`}
              </p>
              <div className={css.pick}>
                <button type="button" className="slab btn" data-main="" onClick={startCovered}>
                  Same morning, with us
                </button>
              </div>
            </>
          )}
          {(phase === "covered" || phase === "booked") && (
            <>
              <p className={css.who}>{phase === "booked" ? "Booked" : "Keep painting. We’ve got this one."}</p>
              {phase === "covered" ? (
                <ol className={css.talk}>
                  {call.lines.slice(Math.max(0, said - 2), said).map(([who, text]) => (
                    <li key={text} data-who={who}>
                      <span className="sr">{who === "caller" ? `${call.from}: ` : "Assistant: "}</span>
                      {line(text)}
                    </li>
                  ))}
                </ol>
              ) : (
                <>
                  <p className={css.slip}>{call.booked}</p>
                  <p>You never put the roller down.</p>
                </>
              )}
            </>
          )}
        </div>
      </div>

      <div className={`wrap ${css.after}`}>
        <div className="measure">
          <p>
            It’s an AI assistant. It tells callers so, it only uses what you’ve told it, and it passes them to you when it isn’t
            sure. This call is a sample.
          </p>
          <More href="/ai-systems" className={css.link}>
            How call answering works
          </More>
        </div>
        <details className={`ask ${css.script}`}>
          <summary>Read the whole call</summary>
          <ol>
            {call.lines.map(([who, text]) => (
              <li key={text}>
                <b>{who === "caller" ? call.from : "Assistant"}</b> {line(text)}
              </li>
            ))}
          </ol>
        </details>
      </div>
    </Ground>
  );
}
