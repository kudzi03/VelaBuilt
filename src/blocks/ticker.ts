/** One animation loop for the whole page. It stops when nobody needs it. */

type Task = (dt: number, now: number) => boolean;

const tasks = new Set<Task>();
let frame = 0;
let last = 0;

function run(now: number) {
  const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
  last = now;
  for (const t of [...tasks]) {
    let more = false;
    try {
      more = t(dt, now);
    } catch (err) {
      // One broken scene must not stop the others.
      console.error("scene:", err);
    }
    if (!more) tasks.delete(t);
  }
  if (tasks.size && !document.hidden) frame = requestAnimationFrame(run);
  else {
    frame = 0;
    last = 0;
  }
}

/** Run a task every frame until it returns false. */
export function tick(task: Task) {
  tasks.add(task);
  if (!frame && !document.hidden) frame = requestAnimationFrame(run);
}

export const untick = (task: Task) => {
  tasks.delete(task);
};

if (typeof document !== "undefined") {
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && tasks.size && !frame) {
      last = 0;
      frame = requestAnimationFrame(run);
    }
  });
}

export const calm = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
