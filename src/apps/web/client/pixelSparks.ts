import type { Sky } from "@domain/sky";

/** One canvas pixel is this many CSS pixels wide, so each spark is a chunky square like the rest of the garden. */
const PX = 3;
const MAX_SPARKS = 320;
/** Travel, in CSS pixels, between bursts while the pointer moves. */
const SPACING = 5;
/** Downward pull, in canvas pixels per second squared. */
const GRAVITY = 45;

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: number;
  life: number;
  age: number;
  phase: number;
}

export interface Sparks {
  resize(): void;
  draw(sky: Sky, dt: number): void;
}

const DAY = ["#e8a33d", "#d2822f", "#e58aa8", "#f2d36b"];
const NIGHT = ["#ffe9a8", "#f2d36b", "#bcd4ff", "#ffffff"];

const rand = (a: number, b: number) => a + Math.random() * (b - a);

/**
 * Pixel sparks that fly off the pointer as it moves: they shoot out, arc down, flicker and go out.
 * Nothing is drawn until the pointer moves, and holding still lets the last ones die away.
 */
export function createSparks(canvas: HTMLCanvasElement): Sparks {
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2d canvas is not available");
  let W = 1;
  let H = 1;
  const sparks: Spark[] = [];
  let last: { x: number; y: number; t: number } | null = null;
  let carried = 0;

  function burst(x: number, y: number, vx: number, vy: number): void {
    const count = 2 + (Math.random() < 0.5 ? 1 : 0);
    for (let i = 0; i < count && sparks.length < MAX_SPARKS; i++) {
      const angle = rand(0, Math.PI * 2);
      const speed = rand(8, 30);
      sparks.push({
        x: x / PX + rand(-2, 2),
        y: y / PX + rand(-2, 2),
        vx: Math.cos(angle) * speed + vx * 0.12,
        vy: Math.sin(angle) * speed - rand(4, 16) + vy * 0.12,
        size: Math.random() < 0.18 ? 2 : 1,
        color: Math.floor(Math.random() * 4),
        life: rand(0.55, 1.2),
        age: 0,
        phase: rand(0, 6.28),
      });
    }
  }

  window.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") return;
    const now = performance.now();
    if (last) {
      const dist = Math.hypot(e.clientX - last.x, e.clientY - last.y);
      const dt = Math.max(0.008, (now - last.t) / 1000);
      carried += dist;
      while (carried >= SPACING) {
        carried -= SPACING;
        burst(e.clientX, e.clientY, ((e.clientX - last.x) / dt) / PX, ((e.clientY - last.y) / dt) / PX);
      }
    }
    last = { x: e.clientX, y: e.clientY, t: now };
  });
  document.documentElement.addEventListener("mouseleave", () => {
    last = null;
    carried = 0;
  });

  function resize(): void {
    W = Math.ceil(window.innerWidth / PX);
    H = Math.ceil(window.innerHeight / PX);
    canvas.width = W;
    canvas.height = H;
  }

  function draw(sky: Sky, dt: number): void {
    ctx!.clearRect(0, 0, W, H);
    if (sparks.length === 0) return;
    const palette = sky.isNight ? NIGHT : DAY;
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      if (!s) continue;
      s.age += dt;
      if (s.age >= s.life) {
        sparks.splice(i, 1);
        continue;
      }
      s.vy += GRAVITY * dt;
      s.vx *= 1 - 0.9 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      const t = s.age / s.life;
      // They flicker, and the last third of their life steps down to nothing.
      const flicker = Math.sin(s.age * 40 + s.phase) > -0.55 ? 1 : 0.35;
      const fade = t < 0.65 ? 1 : t < 0.85 ? 0.6 : 0.3;
      ctx!.globalAlpha = flicker * fade;
      ctx!.fillStyle = palette[s.color] ?? "#ffffff";
      ctx!.fillRect(Math.round(s.x), Math.round(s.y), s.size, s.size);
    }
    ctx!.globalAlpha = 1;
  }

  resize();
  return { resize, draw };
}
