import { mix, type Season, type Sky } from "@domain/sky";

const PX = 2;

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  sway: number;
  freq: number;
  phase: number;
  w: number;
  h: number;
  tint: number;
  /** How far the pointer has pushed it from where it would be, that offset's velocity, and how stirred it is (0..1). */
  ox: number;
  oy: number;
  ovx: number;
  ovy: number;
  stir: number;
}

export interface Weather {
  resize(): void;
  draw(sky: Sky, dt: number, seconds: number): void;
}

const COLORS: Record<Season, string[]> = {
  spring: ["#f4b6c8", "#f9d5df", "#ffffff"],
  summer: ["#f2d36b", "#fff0a8", "#e8b84a"],
  autumn: ["#d2822f", "#a8461f", "#e0b04a"],
  winter: ["#ffffff", "#dfe9f0", "#c3d3de"],
};

const rand = (a: number, b: number) => a + Math.random() * (b - a);

/** How far from the pointer a pixel feels it, in CSS pixels. */
const REACH = 90;
/** A soft spring pulls each pushed pixel back to where it would have drifted to. Under-damped on purpose: it floats home with a slow bob, as if weightless. */
const SPRING = 10;
const DAMPING = 3.4;
/** Anti-gravity: pixels near the pointer are lifted as well as pushed away. */
const LIFT = 620;

/** A fixed, full-page layer of seasonal pixels: petals, pollen, leaves or snow. */
export function createWeather(canvas: HTMLCanvasElement, season: Season): Weather {
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2d canvas is not available");
  let W = 1;
  let H = 1;
  let particles: Particle[] = [];
  /** The pointer in canvas pixels, its velocity, and when it last moved (seconds). Null when absent. */
  let pointer: { x: number; y: number; vx: number; vy: number; at: number } | null = null;

  window.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") return;
    const at = performance.now() / 1000;
    const dt = pointer ? Math.max(0.008, at - pointer.at) : 0.1;
    const x = e.clientX / PX;
    const y = e.clientY / PX;
    pointer = { x, y, vx: pointer ? (x - pointer.x) / dt : 0, vy: pointer ? (y - pointer.y) / dt : 0, at };
  });
  document.documentElement.addEventListener("mouseleave", () => (pointer = null));

  function make(): Particle {
    const falling = season !== "summer";
    return {
      x: rand(0, W),
      y: rand(0, H),
      vx: season === "winter" ? rand(-1, 1) : rand(0.5, 3),
      vy: !falling ? rand(-2, 2) : season === "autumn" ? rand(6, 10) : rand(4, 8),
      sway: season === "autumn" ? rand(4, 9) : season === "spring" ? rand(3, 7) : rand(1, 3),
      freq: rand(0.6, 1.6),
      phase: rand(0, 6.28),
      w: season === "autumn" || season === "spring" ? 2 : Math.random() < 0.2 ? 2 : 1,
      h: season === "autumn" ? 2 : 1,
      tint: Math.floor(Math.random() * 3),
      ox: 0,
      oy: 0,
      ovx: 0,
      ovy: 0,
      stir: 0,
    };
  }

  function resize(): void {
    W = Math.ceil(window.innerWidth / PX);
    H = Math.ceil(window.innerHeight / PX);
    canvas.width = W;
    canvas.height = H;
    particles = Array.from({ length: Math.min(16, Math.max(7, Math.round((W * H) / 18000))) }, make);
  }

  function draw(sky: Sky, dt: number, t: number): void {
    ctx!.clearRect(0, 0, W, H);
    // A pointer that has stopped moving only nudges; one that is sweeping throws pixels along with it.
    const moving = pointer && performance.now() / 1000 - pointer.at < 0.12;
    const reach = REACH / PX;
    for (const p of particles) {
      if (pointer && dt > 0) {
        // Measured from where it is drawn, so a pixel already pushed away is pushed on, not snagged.
        const dx = p.x + p.ox - pointer.x;
        const dy = p.y + p.oy - pointer.y;
        const dist = Math.hypot(dx, dy) || 0.001;
        if (dist < reach) {
          const near = 1 - dist / reach;
          const push = near * near * 380 * dt;
          p.ovx += (dx / dist) * push + (moving ? pointer.vx * near * 0.4 * dt : 0);
          p.ovy += (dy / dist) * push + (moving ? pointer.vy * near * 0.4 * dt : 0) - near * near * LIFT * dt;
          p.stir = Math.min(1, p.stir + near * dt * 10);
        }
      }
      if (dt > 0) {
        // Spring the offset back to zero: the pixel returns to its own drifting path.
        p.ovx += (-SPRING * p.ox - DAMPING * p.ovx) * dt;
        p.ovy += (-SPRING * p.oy - DAMPING * p.ovy) * dt;
        p.ox += p.ovx * dt;
        p.oy += p.ovy * dt;
        p.stir *= Math.exp(-1.6 * dt);
      }
      p.y += p.vy * dt;
      p.x += (p.vx + Math.sin(t * p.freq + p.phase) * p.sway) * dt;
      if (p.y > H + 2) {
        p.y = -2;
        p.x = rand(0, W);
      } else if (p.y < -2) {
        p.y = H + 2;
        p.x = rand(0, W);
      }
      p.x = ((p.x % W) + W) % W;

      let color = COLORS[season][p.tint] ?? "#ffffff";
      if (season === "winter" && !sky.isNight) color = mix(color, "#8aa0b2", 0.75);
      const base = season === "summer" ? 0.25 + 0.75 * (Math.sin(t * p.freq * 2 + p.phase) * 0.5 + 0.5) : 0.55;
      // A disturbed pixel brightens for a moment, so the touch is visible.
      ctx!.globalAlpha = Math.min(1, base + p.stir * 0.45);
      ctx!.fillStyle = color;
      ctx!.fillRect(Math.round(p.x), Math.round(p.y), p.w, p.h);
    }
    ctx!.globalAlpha = 1;
  }

  resize();
  return { resize, draw };
}
