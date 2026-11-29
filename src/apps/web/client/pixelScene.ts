import { bayer, CLOUDS, FOX_FRAMES, hash, RIDGES, ridgeRow, TREE_SPRITES, TREES } from "@domain/pixel";
import { hexToRgb, mix, MOON, type Sky } from "@domain/sky";

type RGB = [number, number, number];

/** Scene height in CSS pixels stays fixed; the pixel size decides how many rows that is. */
const SCENE_HEIGHT = 360;
const STAR_COUNT = 48;

export interface Scene {
  resize(): void;
  draw(sky: Sky, seconds: number, animate: boolean): void;
}

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/** A spring that rocks a thing back to rest: stiffness and damping (under-damped, so it wobbles home). */
const LEAN_SPRING = 38;
const LEAN_DAMPING = 4.5;
const FIREFLY_SPRING = 9;
const FIREFLY_DAMPING = 3.2;

export interface SceneOptions {
  /** The windmill on the middle hill. */
  windmill?: boolean;
  /** The fox that patrols the ridge. */
  fox?: boolean;
  /** Flip the land (hills, trees, the fox's route) left to right, so a second banner is not a copy of the first. */
  mirror?: boolean;
  /** Seconds added to the clock, so two banners do not drift in step. */
  timeOffset?: number;
  /** Slide the land sideways (0..1 of the width, wrapping), so a banner shows a different stretch of country. */
  shift?: number;
  /** A flock of this many birds crossing the sky. */
  birds?: number;
}

/** A bird is two frames of a small pixel "v": wings up, then wings down. */
const BIRD_UP = ["B...B", ".B.B.", "..B.."];
const BIRD_DOWN = ["..B..", ".B.B.", "B...B"];

interface Bird {
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
}

export function createScene(canvas: HTMLCanvasElement, options: SceneOptions = {}): Scene {
  const { windmill = true, fox: withFox = true, mirror = false, timeOffset = 0, shift = 0, birds: birdCount = 0 } = options;
  /** Land position along the banner for a given 0..1 fraction: mirrored and slid as asked. */
  const landU = (u: number): number => (((mirror ? 1 - u : u) + shift) % 1 + 1) % 1;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2d canvas is not available");

  let H = SCENE_HEIGHT / 0.5;
  let W = 1;
  let px = 4;
  let img = ctx.createImageData(1, H);
  let far = new Int16Array(1);
  let mid = new Int16Array(1);
  let front = new Int16Array(1);
  const stars = Array.from({ length: STAR_COUNT }, (_, i) => ({ u: hash(i * 3 + 1), v: hash(i * 3 + 2) * 0.5 }));

  // The pointer, and the small amount of state the scene keeps so things can react and then settle back.
  let pointer: { x: number; y: number } | null = null;
  /** How fast the pointer is moving (CSS pixels per second, smoothed) and when it last did. */
  let pointerSpeed = 0;
  let pointerAt = 0;
  window.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") return;
    const now = performance.now();
    if (pointer) {
      const v = Math.hypot(e.clientX - pointer.x, e.clientY - pointer.y) / Math.max(0.008, (now - pointerAt) / 1000);
      pointerSpeed = pointerSpeed * 0.6 + v * 0.4;
    }
    pointerAt = now;
    pointer = { x: e.clientX, y: e.clientY };
  });
  document.documentElement.addEventListener("mouseleave", () => (pointer = null));
  /** A lens-and-ripple field that follows the pointer: it swells while the pointer sweeps and flattens when it rests. */
  const field = { x: 0, y: 0, energy: 0 };
  let lastT = 0;
  let spin = 0.35;
  const lean = TREES.map(() => ({ x: 0, v: 0 }));
  const flies = Array.from({ length: 8 }, () => ({ ox: 0, oy: 0, vx: 0, vy: 0 }));
  const foxHop = { t: -1, cool: 0 };
  // The flock lives in CSS pixels, so its speed does not depend on the pixel size.
  let flock: Bird[] = [];
  function seedFlock(): void {
    const width = W * px;
    const height = H * px;
    flock = Array.from({ length: birdCount }, (_, i) => ({
      x: width * 0.08 + hash(i * 5 + 91) * width * 0.3,
      y: height * 0.1 + hash(i * 5 + 92) * height * 0.3,
      vx: 28 + hash(i * 5 + 93) * 10,
      vy: (hash(i * 5 + 94) - 0.5) * 8,
      phase: hash(i * 5 + 95) * 6.28,
    }));
  }

  function resize(): void {
    const width = canvas.parentElement?.clientWidth ?? window.innerWidth;
    px = width < 600 ? 1.5 : 2;
    H = Math.round(SCENE_HEIGHT / px);
    W = Math.max(1, Math.ceil(width / px));
    canvas.width = W;
    canvas.height = H;
    canvas.style.height = `${H * px}px`;
    img = ctx!.createImageData(W, H);
    far = new Int16Array(W);
    mid = new Int16Array(W);
    front = new Int16Array(W);
    seedFlock();
    for (let x = 0; x < W; x++) {
      const u = landU((x + 0.5) / W);
      far[x] = ridgeRow(RIDGES.far, u, H);
      mid[x] = ridgeRow(RIDGES.mid, u, H);
      front[x] = ridgeRow(RIDGES.front, u, H);
    }
  }

  function draw(sky: Sky, t: number, animate: boolean): void {
    const d = img.data;
    d.fill(0);
    const dt = animate ? Math.min(0.2, Math.max(0, t - lastT)) : 0;
    lastT = t;
    // The pointer in scene pixels (the page scrolls, so it is measured every frame), or null when away.
    const rect = canvas.getBoundingClientRect();
    const ptr = animate && pointer ? { x: (pointer.x - rect.left) / px, y: (pointer.y - rect.top) / px } : null;
    /** 0 far from the pointer, rising to 1 right under it; `reach` is in CSS pixels. */
    const nearTo = (x: number, y: number, reach: number): number => {
      if (!ptr) return 0;
      const dist = Math.hypot(x - ptr.x, y - ptr.y);
      const r = reach / px;
      return dist >= r ? 0 : (1 - dist / r) ** 2;
    };
    const set = (x: number, y: number, c: RGB, a = 255) => {
      if (x < 0 || y < 0 || x >= W || y >= H) return;
      const i = (y * W + x) * 4;
      d[i] = c[0];
      d[i + 1] = c[1];
      d[i + 2] = c[2];
      d[i + 3] = a;
    };
    const col = (hex: string): RGB => hexToRgb(hex);
    const tt = animate ? t + timeOffset : 0;
    // The pixels are tiny, so shapes are sized in units that keep the old proportions.
    const s = 1 / px; // scene pixels per CSS pixel
    const k = 3 * s; // scale of the original 3px-per-pixel art
    const sp = Math.max(1, Math.ceil(3 * s)); // sprite pixel
    const st = Math.max(1, Math.round(s)); // star / firefly size
    const block = (x: number, y: number, c: RGB, w = sp, h = sp) => {
      for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) set(x + dx, y + dy, c);
    };

    // Dithered dusk glow rising from the horizon.
    const glow = col(mix(sky.bg, mix(sky.accent, "#4f5fc4", clamp01(sky.stars)), 0.2));
    for (let y = 0; y < H; y++) {
      const v = Math.pow(clamp01(y / (H * 0.8)), 2.6) * 0.85;
      for (let x = 0; x < W; x++) if (v > bayer(x, y)) set(x, y, glow);
    }

    // Stars.
    const starCol = col(sky.ink);
    stars.forEach((star, i) => {
      if (i / STAR_COUNT >= sky.stars) return;
      if (animate && Math.floor(tt * 2 + i * 1.7) % 9 === 0) return;
      // A star the pointer passes close to flares up for a moment.
      const flare = nearTo(star.u * W, star.v * H, 55) > 0.2 ? 2 : 1;
      block(Math.floor(star.u * W), Math.floor(star.v * H), starCol, st * flare, st * flare);
    });

    // Sun or crescent moon with a dithered halo.
    const cx = Math.round(sky.bodyX * W);
    const cy = Math.round(sky.bodyY * H);
    const bodyCol = col(sky.body);
    const haloCol = col(mix(sky.bg, sky.body, 0.45));
    const isMoon = sky.body === MOON;
    const R = Math.ceil(9 * k);
    for (let py = -R; py <= R; py++) {
      for (let pxl = -R; pxl <= R; pxl++) {
        const dx = pxl / k;
        const dy = py / k;
        const r2 = dx * dx + dy * dy;
        const x = cx + pxl;
        const y = cy + py;
        if (r2 <= 10) {
          const bite = (dx - 2) * (dx - 2) + (dy + 1) * (dy + 1) <= 8;
          if (!(isMoon && bite)) set(x, y, bodyCol);
        } else if (r2 <= 36 && bayer(x, y) < 0.3) set(x, y, haloCol);
        else if (r2 <= 72 && bayer(x, y) < 0.1) set(x, y, haloCol);
      }
    }

    // Drifting clouds.
    const cloudCol = col(mix(sky.bg, sky.ink, 0.1));
    for (const cloud of CLOUDS) {
      const w = Math.round(cloud.w * 1.4 * k);
      const row = Math.round((cloud.row * H) / 80);
      const x0 = ((cloud.u * W + tt * cloud.speed * 2 * k) % (W + 40 * k)) - 20 * k;
      for (let dy = Math.round(-3 * k); dy <= Math.round(2 * k); dy++) {
        for (let dx = -w; dx <= w; dx++) {
          const a = (dx / w) ** 2 + (dy / (2.2 * k)) ** 2 < 1;
          const b = ((dx - w * 0.35) / (w * 0.55)) ** 2 + ((dy + 2 * k) / (2 * k)) ** 2 < 1;
          if (a || b) set(Math.round(x0 + dx), row + dy, cloudCol);
        }
      }
    }

    // A flock of birds. Each one only looks at its few nearest neighbours: stay close, don't crowd, head the same way.
    if (flock.length) {
      const widthCss = W * px;
      const home = H * px * 0.3;
      if (dt > 0) {
        const view = flock.map((b) => ({ b, near: flock.filter((o) => o !== b).sort((p, q) => Math.hypot(p.x - b.x, p.y - b.y) - Math.hypot(q.x - b.x, q.y - b.y)).slice(0, 5) }));
        for (const { b, near } of view) {
          let ax = 0;
          let ay = 0;
          if (near.length) {
            const cx = near.reduce((n, o) => n + o.x, 0) / near.length;
            const cy = near.reduce((n, o) => n + o.y, 0) / near.length;
            const avx = near.reduce((n, o) => n + o.vx, 0) / near.length;
            const avy = near.reduce((n, o) => n + o.vy, 0) / near.length;
            ax += (cx - b.x) * 0.3 + (avx - b.vx) * 1.6;
            ay += (cy - b.y) * 0.3 + (avy - b.vy) * 1.6;
            for (const o of near) {
              const d = Math.hypot(b.x - o.x, b.y - o.y) || 1;
              if (d < 46) {
                ax += ((b.x - o.x) / d) * (46 - d) * 6;
                ay += ((b.y - o.y) / d) * (46 - d) * 6;
              }
            }
          }
          // The flock heads across the banner and holds its height.
          ax += 9;
          ay += (home - b.y) * 0.6;
          if (ptr) {
            const dx = b.x - ptr.x * px;
            const dy = b.y - ptr.y * px;
            const d = Math.hypot(dx, dy) || 1;
            if (d < 120) {
              ax += (dx / d) * (1 - d / 120) * 520;
              ay += (dy / d) * (1 - d / 120) * 520;
            }
          }
          b.vx += ax * dt;
          b.vy += ay * dt;
          const speed = Math.hypot(b.vx, b.vy) || 1;
          const clamped = Math.min(70, Math.max(22, speed));
          b.vx = (b.vx / speed) * clamped;
          b.vy = (b.vy / speed) * clamped;
        }
        for (const b of flock) {
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          if (b.x > widthCss + 16) b.x = -16;
          if (b.x < -16) b.x = widthCss + 16;
          b.y = Math.min(H * px * 0.5, Math.max(H * px * 0.06, b.y));
        }
      }
      const birdCol = col(mix(sky.ink, sky.bg, 0.1));
      for (const b of flock) {
        const frame = animate && Math.floor(tt * 6 + b.phase) % 2 === 0 ? BIRD_UP : BIRD_DOWN;
        const flip = b.vx < 0;
        frame.forEach((row, ry) => {
          for (let rx = 0; rx < row.length; rx++) {
            if (row[flip ? row.length - 1 - rx : rx] === "B") block(Math.round(b.x / px) + rx * sp, Math.round(b.y / px) + ry * sp, birdCol);
          }
        });
      }
    }

    // Far hill: a checker dither over the sky.
    const farCol = col(sky.hill1);
    for (let x = 0; x < W; x++) {
      for (let y = far[x] ?? 0; y < H; y++) {
        const keep = 0.62 * (1 - clamp01((y - (far[x] ?? 0)) / (H - (far[x] ?? 0))));
        if (bayer(x, y) < keep) set(x, y, farCol);
      }
    }

    // Middle hill, fading out into the page with dither.
    const midCol = col(mix(sky.hill1, sky.hill2, 0.4));
    for (let x = 0; x < W; x++) {
      const top = mid[x] ?? 0;
      for (let y = top; y < H; y++) {
        const keep = 1 - Math.pow(clamp01((y - top) / (H - top)), 1.3);
        if (y === top || bayer(x, y) < keep) set(x, y, midCol);
      }
    }

    // Moinho saloio: a whitewashed round tower with a thatched cone and cloth sails.
    if (windmill) {
      const night = 0.1 + sky.stars * 0.78;
      const wall = col(mix("#f6f1e6", sky.bg, night));
      const shade = col(mix("#d6cdbb", sky.bg, night));
      const band = col(mix("#3f6aa8", sky.bg, night));
      const thatch = col(mix("#b0813f", sky.bg, night));
      const thatchDark = col(mix("#876029", sky.bg, night));
      const wood = col(mix("#6b4a2b", sky.bg, night));
      const cloth = col(mix("#f1ead8", sky.bg, night));
      const door = col(mix("#3a2a1d", sky.bg, night * 0.6));
      const u = sp * 2;
      const mx = Math.round(0.72 * W);
      const base = (mid[Math.min(W - 1, mx)] ?? 0) + u;
      const rowsT = 14;
      for (let r = 0; r < rowsT; r++) {
        const half = 4 - Math.floor(r / 5); // tapers from 9 wide to 5 wide
        for (let dx = -half; dx <= half; dx++) {
          const c = r < 2 ? band : dx >= half - 1 ? shade : wall;
          block(mx + dx * u, base - (r + 1) * u, c, u, u);
        }
      }
      block(mx - u, base - 4 * u, door, 2 * u, 3 * u); // door
      block(mx - u / 2, base - 9 * u, door, u, u); // window
      for (let r = 0; r < 6; r++) {
        for (let dx = -(3 - Math.floor(r / 2) * 1); dx <= 3 - Math.floor(r / 2); dx++) {
          block(mx + dx * u, base - (rowsT + r + 1) * u, dx > 0 ? thatchDark : thatch, u, u);
        }
      }
      const hubX = mx;
      const hubY = base - (rowsT + 2) * u;
      // The sails turn faster the closer the pointer comes, then slow back down.
      if (animate) spin += (0.5 + nearTo(hubX, hubY, 160) * 7) * dt;
      const spinNow = animate ? spin : 0.35;
      for (let arm = 0; arm < 4; arm++) {
        const a = spinNow + (arm * Math.PI) / 2;
        const dxu = Math.cos(a);
        const dyu = Math.sin(a);
        for (let i = 1; i <= 15; i++) {
          const x = Math.round(hubX + dxu * i * u);
          const y = Math.round(hubY + dyu * i * u);
          block(x, y, wood, u, u);
          if (i >= 5) for (const side of [1, 2]) block(Math.round(x - dyu * side * u), Math.round(y + dxu * side * u), cloth, u, u);
        }
      }
      block(hubX - u / 2, hubY - u / 2, wood, u * 2, u * 2);
    }

    // Trees stand on the middle hill and sway a pixel.
    const leaf = sky.leaf;
    const palette: Record<string, RGB> = {
      L: col(leaf),
      h: col(mix(leaf, "#ffffff", 0.3)),
      l: col(mix(leaf, "#000000", 0.3)),
      T: col(mix("#4a3526", sky.bg, 0.25)),
    };
    for (const [ti, tree] of TREES.entries()) {
      const rows = TREE_SPRITES[tree.kind];
      const width = rows[0]?.length ?? 0;
      const treeU = landU(tree.u);
      const ox = Math.round(treeU * W - (width * sp) / 2);
      const baseY = mid[Math.min(W - 1, Math.max(0, Math.round(treeU * W)))] ?? 0;
      const oy = baseY - (rows.length - 2) * sp;
      const trunkRow = rows.findIndex((r) => r.includes("T"));
      const sway = animate && Math.floor(tt * 0.9 + tree.phase) % 3 === 0 ? sp : 0;
      // A tree leans away from the pointer and rocks back to upright when it leaves.
      const state = lean[ti];
      if (state && dt > 0) {
        const cx = ox + (width * sp) / 2;
        const near = nearTo(cx, oy + (trunkRow * sp) / 2, 80);
        const target = ptr && near > 0 ? Math.sign(cx - ptr.x || 1) * near * 3 : 0;
        state.v += (LEAN_SPRING * (target - state.x) - LEAN_DAMPING * state.v) * dt;
        state.x += state.v * dt;
      }
      rows.forEach((row, ry) => {
        const lift = state && ry < trunkRow ? Math.round(state.x * clamp01((trunkRow - ry) / Math.max(1, trunkRow))) * sp : 0;
        const shift = (ry < trunkRow - 2 ? sway : 0) + lift;
        for (let rx = 0; rx < row.length; rx++) {
          const ch = row[rx] ?? ".";
          const c = palette[ch];
          if (!c) continue;
          if (ch !== "T" && bayer(rx + ox, ry) >= sky.leafOpacity) continue;
          block(ox + rx * sp + shift, oy + ry * sp, c);
        }
      });
    }

    // Front ground: bright edge, then dither fading out.
    const frontCol = col(sky.hill2);
    const edgeCol = col(mix(sky.hill2, "#ffffff", 0.28 * (1 - sky.stars * 0.65)));
    for (let x = 0; x < W; x++) {
      const top = front[x] ?? 0;
      for (let y = top; y < H; y++) {
        if (y === top) set(x, y, edgeCol);
        else {
          const keep = 1 - clamp01((y - top) / (H - top));
          if (bayer(x, y) < keep) set(x, y, frontCol);
        }
      }
    }

    // Fireflies at night.
    if (sky.stars > 0.4) {
      const fly = col("#f2e36b");
      for (let i = 0; i < 8; i++) {
        const fx = Math.floor(hash(i + 40) * W + Math.sin(tt * 0.6 + i) * 3 * k);
        const fy = (front[Math.min(W - 1, Math.max(0, fx))] ?? 0) - 3 * k - Math.floor(hash(i + 70) * 9 * k) + Math.round(Math.cos(tt * 0.8 + i * 2) * k);
        // Fireflies drift away from the pointer, lifted as if weightless, and float back.
        const f = flies[i];
        if (f && dt > 0) {
          const near = nearTo(fx + f.ox, fy + f.oy, 70);
          if (ptr && near > 0) {
            const dx = fx + f.ox - ptr.x;
            const dy = fy + f.oy - ptr.y;
            const len = Math.hypot(dx, dy) || 1;
            f.vx += (dx / len) * near * 260 * dt;
            f.vy += (dy / len) * near * 260 * dt - near * 340 * dt;
          }
          f.vx += (-FIREFLY_SPRING * f.ox - FIREFLY_DAMPING * f.vx) * dt;
          f.vy += (-FIREFLY_SPRING * f.oy - FIREFLY_DAMPING * f.vy) * dt;
          f.ox += f.vx * dt;
          f.oy += f.vy * dt;
        }
        if (!animate || Math.sin(tt * 2.5 + i * 1.9) > -0.3) block(fx + Math.round(f?.ox ?? 0), fy + Math.round(f?.oy ?? 0), fly, st, st);
      }
    }

    // A fox patrols the ridge.
    const frame = withFox ? (FOX_FRAMES[animate ? Math.floor(tt * 4) % 2 : 0] ?? FOX_FRAMES[0]) : undefined;
    if (frame) {
      const span = Math.max(1, W * 0.78);
      const p = (tt * 5 * k) % (2 * span);
      const goingRight = p < span;
      const walked = Math.round(W * 0.11 + (goingRight ? p : 2 * span - p));
      const foxLen = (frame[0]?.length ?? 0) * sp;
      const fx = mirror ? Math.round(W - walked - foxLen) : walked;
      const facingRight = mirror ? !goingRight : goingRight;
      const baseFoot = (front[Math.min(W - 1, Math.max(0, fx))] ?? 0) + 1;
      // The fox hops when the pointer comes close, then carries on.
      const foxWidth = (frame[0]?.length ?? 0) * sp;
      if (animate) {
        if (foxHop.t >= 0) {
          foxHop.t += dt;
          if (foxHop.t > 0.55) {
            foxHop.t = -1;
            foxHop.cool = 0.7;
          }
        } else {
          foxHop.cool = Math.max(0, foxHop.cool - dt);
          if (ptr && foxHop.cool === 0 && Math.abs(fx + foxWidth / 2 - ptr.x) < 45 / px && Math.abs(baseFoot - 8 - ptr.y) < 60 / px) foxHop.t = 0;
        }
      }
      const hop = foxHop.t >= 0 ? Math.round(Math.sin((Math.PI * foxHop.t) / 0.55) * 6 * sp) : 0;
      const foot = baseFoot - hop;
      const dim = sky.stars * 0.5;
      const fox: Record<string, RGB> = {
        F: col(mix("#d2742f", sky.bg, dim)),
        W: col(mix("#efe6d2", sky.bg, dim)),
        N: col("#2a2018"),
      };
      frame.forEach((row, ry) => {
        for (let rx = 0; rx < row.length; rx++) {
          const c = fox[row[rx] ?? "."];
          if (!c) continue;
          const x = fx + (facingRight ? rx : row.length - 1 - rx) * sp;
          block(x, foot - (frame.length - ry) * sp, c);
        }
      });
    }

    // Four colours only: paper (transparent) plus three shades.
    // Tone becomes the choice between them, with ordered dither at the borders.
    const paper = col(sky.bg);
    // By day: sand, terracotta, deep brown. By night: two indigos and the pale ink of the stars,
    // so the land stays a dark silhouette and only the sky lights remain bright.
    const nt = clamp01(sky.stars * 1.5);
    const dayRamp = [mix(sky.hill1, sky.accent, 0.3), sky.accent, mix(sky.accent, sky.ink, 0.65)];
    const nightRamp = [mix(sky.bg, "#4f5fc4", 0.22), mix(sky.bg, "#4f5fc4", 0.5), sky.ink];
    const ramp = dayRamp.map((c, i) => col(mix(c, nightRamp[i] ?? c, nt)));
    const dist = (r: number, g: number, b: number) => Math.hypot(r - paper[0], g - paper[1], b - paper[2]);
    const topDist = Math.max(1, dist(...(ramp[2] ?? paper)));
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 4;
        if (d[i + 3] === 0) continue;
        const far = dist(d[i] ?? 0, d[i + 1] ?? 0, d[i + 2] ?? 0) / topDist;
        const tone = far < 0.03 ? 0 : Math.min(1, Math.sqrt(far) * 1.15);
        const level = Math.floor(tone * ramp.length + bayer(x + 2, y + 1));
        const c = level > 0 ? ramp[Math.min(ramp.length, level) - 1] : undefined;
        if (c) {
          d[i] = c[0];
          d[i + 1] = c[1];
          d[i + 2] = c[2];
        } else d[i + 3] = 0;
      }
    }

    // Field distortion: pixels around the pointer are pulled toward it, like a lens, with rings rippling outward.
    // It runs on the finished picture, so every pixel it moves is still one of the scene's own colours.
    const sweeping = performance.now() - pointerAt < 120 ? pointerSpeed : 0;
    if (dt > 0) {
      field.energy = Math.max(field.energy * Math.exp(-2.4 * dt), clamp01(sweeping / 650));
      if (ptr) {
        if (field.energy < 0.03) {
          field.x = ptr.x;
          field.y = ptr.y;
        } else {
          const follow = 1 - Math.exp(-10 * dt);
          field.x += (ptr.x - field.x) * follow;
          field.y += (ptr.y - field.y) * follow;
        }
      }
    }
    if (field.energy > 0.03) {
      const R = 125 / px;
      const amp = 7 / px;
      const wavelength = 15 / px;
      const src = new Uint8ClampedArray(d);
      const x0 = Math.max(0, Math.floor(field.x - R));
      const x1 = Math.min(W - 1, Math.ceil(field.x + R));
      const y0 = Math.max(0, Math.floor(field.y - R));
      const y1 = Math.min(H - 1, Math.ceil(field.y + R));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const dx = x - field.x;
          const dy = y - field.y;
          const r = Math.hypot(dx, dy);
          if (r >= R || r < 0.5) continue;
          const f = (1 - r / R) ** 1.6 * field.energy;
          const lens = 1 - 0.4 * f;
          const wave = Math.sin((r / wavelength) * Math.PI * 2 - tt * 9) * amp * f;
          const sx = Math.round(field.x + dx * lens + (dx / r) * wave);
          const sy = Math.round(field.y + dy * lens + (dy / r) * wave);
          const i = (y * W + x) * 4;
          if (sx < 0 || sy < 0 || sx >= W || sy >= H) {
            d[i + 3] = 0;
            continue;
          }
          const j = (sy * W + sx) * 4;
          d[i] = src[j] ?? 0;
          d[i + 1] = src[j + 1] ?? 0;
          d[i + 2] = src[j + 2] ?? 0;
          d[i + 3] = src[j + 3] ?? 0;
        }
      }
    }

    ctx!.putImageData(img, 0, 0);
  }

  resize();
  return { resize, draw };
}
