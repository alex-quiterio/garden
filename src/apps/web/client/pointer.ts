/**
 * One place that knows where the pointer is, whether it is a mouse or a finger. The weather pixels, the sparks and
 * the landscape banners all read from it, so touching the screen disturbs them the way the mouse does.
 */
export interface LivePointer {
  /** True while a mouse is over the page or a finger is down. */
  present: boolean;
  /** Position in CSS pixels, and velocity in CSS pixels per second (smoothed). */
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** When it last moved, and when a finger last touched down, in seconds on the performance clock. */
  at: number;
  tapAt: number;
}

export const live: LivePointer = { present: false, x: 0, y: 0, vx: 0, vy: 0, at: 0, tapAt: -10 };

type MoveFn = (x: number, y: number, dx: number, dy: number, dt: number) => void;
type TapFn = (x: number, y: number) => void;
const moves = new Set<MoveFn>();
const taps = new Set<TapFn>();

/** Called as the pointer travels, with how far and how long since the last move. */
export const onPointerMove = (fn: MoveFn): void => void moves.add(fn);
/** Called when a finger first touches the screen. */
export const onPointerTap = (fn: TapFn): void => void taps.add(fn);

function moveTo(x: number, y: number): void {
  const now = performance.now() / 1000;
  const was = live.present;
  const dt = was ? Math.max(0.008, now - live.at) : 0.1;
  const dx = was ? x - live.x : 0;
  const dy = was ? y - live.y : 0;
  live.vx = was ? live.vx * 0.6 + (dx / dt) * 0.4 : 0;
  live.vy = was ? live.vy * 0.6 + (dy / dt) * 0.4 : 0;
  live.x = x;
  live.y = y;
  live.at = now;
  live.present = true;
  for (const fn of moves) fn(x, y, dx, dy, dt);
}

let tracking = false;

/** Start listening. Safe to call more than once. */
export function trackPointer(): void {
  if (tracking) return;
  tracking = true;
  // A mouse or pen. Fingers are handled below, because pointer events stop when the browser starts to scroll.
  window.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "touch") moveTo(e.clientX, e.clientY);
  });
  document.documentElement.addEventListener("mouseleave", () => (live.present = false));

  const touch = (e: TouchEvent): { x: number; y: number } | null => {
    const t = e.touches[0];
    return t ? { x: t.clientX, y: t.clientY } : null;
  };
  window.addEventListener(
    "touchstart",
    (e) => {
      const p = touch(e);
      if (!p) return;
      live.present = false; // a new touch starts fresh, not as a leap from the last one
      moveTo(p.x, p.y);
      live.tapAt = performance.now() / 1000;
      for (const fn of taps) fn(p.x, p.y);
    },
    { passive: true },
  );
  window.addEventListener(
    "touchmove",
    (e) => {
      const p = touch(e);
      if (p) moveTo(p.x, p.y);
    },
    { passive: true },
  );
  const lift = (e: TouchEvent): void => {
    if (e.touches.length === 0) live.present = false;
  };
  window.addEventListener("touchend", lift, { passive: true });
  window.addEventListener("touchcancel", lift, { passive: true });
}
