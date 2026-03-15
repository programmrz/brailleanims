import { generateFrames, miniGridToFrames } from './braille.js';
import type { BrailleAnimation, AnimationType } from './types.js';

const k = (c: number, r: number) => `${c},${r}`;

// ═══════════════════════════════════════════════════════════════
// CLASSIC SINGLE-CHARACTER
// ═══════════════════════════════════════════════════════════════

const dots: BrailleAnimation = {
  frames: ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'],
  interval: 80,
};

// ═══════════════════════════════════════════════════════════════
// GRID ANIMATIONS (4 cols × 8 rows = 2×2 braille chars)
// ═══════════════════════════════════════════════════════════════

function makeSnake(): BrailleAnimation {
  const C = 4, R = 8, TRAIL = 5;
  const path: [number, number][] = [];
  for (let r = 0; r < R; r++) {
    if (r % 2 === 0) {
      for (let c = 0; c < C; c++) path.push([r, c]);
    } else {
      for (let c = C - 1; c >= 0; c--) path.push([r, c]);
    }
  }
  const total = path.length;
  return {
    frames: generateFrames(R, C, total, (f) => {
      const d: [number, number][] = [];
      for (let t = 0; t < TRAIL; t++) {
        d.push(path[(f - t + total) % total]);
      }
      return d;
    }),
    interval: 60,
  };
}

function makeRain(): BrailleAnimation {
  const C = 4, R = 8, FRAMES = 16;
  const drops: { col: number; startFrame: number; speed: number }[] = [
    { col: 0, startFrame: 0, speed: 1 },
    { col: 1, startFrame: 4, speed: 2 },
    { col: 2, startFrame: 2, speed: 1 },
    { col: 3, startFrame: 7, speed: 2 },
    { col: 0, startFrame: 8, speed: 2 },
    { col: 1, startFrame: 1, speed: 1 },
    { col: 2, startFrame: 10, speed: 2 },
    { col: 3, startFrame: 3, speed: 1 },
  ];
  return {
    frames: generateFrames(R, C, FRAMES, (f) => {
      const d: [number, number][] = [];
      for (const drop of drops) {
        const elapsed = (f - drop.startFrame + FRAMES) % FRAMES;
        const y = elapsed * drop.speed;
        if (y < R) d.push([y, drop.col]);
        if (y - 1 >= 0 && y - 1 < R) d.push([y - 1, drop.col]);
      }
      return d;
    }),
    interval: 100,
  };
}

function makeWave(): BrailleAnimation {
  const C = 4, R = 8, FRAMES = 8;
  return {
    frames: generateFrames(R, C, FRAMES, (f) => {
      const d: [number, number][] = [];
      for (let x = 0; x < C; x++) {
        const y = Math.round(3.5 + 3 * Math.sin(2 * Math.PI * (x / C - f / FRAMES)));
        if (y >= 0 && y < R) {
          d.push([y, x]);
          if (y + 1 < R) d.push([y + 1, x]);
        }
      }
      return d;
    }),
    interval: 120,
  };
}

function makePulse(): BrailleAnimation {
  const C = 4, R = 8;
  const rings: [number, number][][] = [
    // Ring 0: center 2 dots
    [[3, 1], [3, 2], [4, 1], [4, 2]],
    // Ring 1: 2×4
    [[2, 1], [2, 2], [3, 1], [3, 2], [4, 1], [4, 2], [5, 1], [5, 2]],
    // Ring 2: 4×4
    [[2, 0], [2, 1], [2, 2], [2, 3], [3, 0], [3, 1], [3, 2], [3, 3],
     [4, 0], [4, 1], [4, 2], [4, 3], [5, 0], [5, 1], [5, 2], [5, 3]],
    // Ring 3: 4×6
    [[1, 0], [1, 1], [1, 2], [1, 3], [2, 0], [2, 1], [2, 2], [2, 3],
     [3, 0], [3, 1], [3, 2], [3, 3], [4, 0], [4, 1], [4, 2], [4, 3],
     [5, 0], [5, 1], [5, 2], [5, 3], [6, 0], [6, 1], [6, 2], [6, 3]],
    // Ring 4: full 4×8
    ...(() => {
      const all: [number, number][] = [];
      for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) all.push([y, x]);
      return [all];
    })(),
  ];
  const seq = [0, 1, 2, 3, 4, 3, 2, 1, 0];
  return {
    frames: generateFrames(R, C, seq.length, (f) => rings[seq[f]]),
    interval: 150,
  };
}

function makeScan(): BrailleAnimation {
  const C = 4, R = 8;
  const seq = [0, 1, 2, 3, 2, 1];
  return {
    frames: generateFrames(R, C, seq.length, (f) => {
      const col = seq[f];
      const d: [number, number][] = [];
      for (let y = 0; y < R; y++) d.push([y, col]);
      return d;
    }),
    interval: 120,
  };
}

function makeDna(): BrailleAnimation {
  const C = 4, R = 8, FRAMES = 8;
  return {
    frames: generateFrames(R, C, FRAMES, (f) => {
      const d: [number, number][] = [];
      for (let y = 0; y < R; y++) {
        const phase = 2 * Math.PI * ((y + f) / R);
        const x1 = Math.round(1.5 + 1.3 * Math.cos(phase));
        const x2 = Math.round(1.5 - 1.3 * Math.cos(phase));
        if (x1 >= 0 && x1 < C) d.push([y, x1]);
        if (x2 >= 0 && x2 < C && x2 !== x1) d.push([y, x2]);
      }
      return d;
    }),
    interval: 100,
  };
}

function makeCascade(): BrailleAnimation {
  const C = 4, R = 8;
  // Fill col by col, then clear col by col
  return {
    frames: generateFrames(R, C, 8, (f) => {
      const d: [number, number][] = [];
      let startCol: number, endCol: number;
      if (f < 4) {
        startCol = 0; endCol = f;
      } else {
        startCol = f - 4; endCol = 3;
      }
      for (let c = startCol; c <= endCol; c++) {
        for (let r = 0; r < R; r++) d.push([r, c]);
      }
      return d;
    }),
    interval: 120,
  };
}

function makeOrbit(): BrailleAnimation {
  const C = 4, R = 8, TRAIL = 3, FRAMES = 12;
  return {
    frames: generateFrames(R, C, FRAMES, (f) => {
      const d: [number, number][] = [];
      for (let t = 0; t < TRAIL; t++) {
        const i = f - t;
        const angle = 2 * Math.PI * i / FRAMES;
        const x = Math.round(1.5 + 1.4 * Math.cos(angle));
        const y = Math.round(3.5 + 3 * Math.sin(angle));
        d.push([y, x]);
      }
      return d;
    }),
    interval: 80,
  };
}

function makeBreathe(): BrailleAnimation {
  const C = 4, R = 8, FRAMES = 12;
  return {
    frames: generateFrames(R, C, FRAMES, (f) => {
      const d: [number, number][] = [];
      const t = f / FRAMES * 2 * Math.PI;
      const radius = 1.5 + 1.5 * Math.sin(t);
      const cx = 1.5, cy = 3.5;
      for (let y = 0; y < R; y++) {
        for (let x = 0; x < C; x++) {
          const dx = (x - cx) / 1.5;
          const dy = (y - cy) / 3.5;
          if (dx * dx + dy * dy <= (radius / 2) * (radius / 2)) {
            d.push([y, x]);
          }
        }
      }
      return d;
    }),
    interval: 150,
  };
}

function makeCheckerboard(): BrailleAnimation {
  const C = 4, R = 8;
  return {
    frames: generateFrames(R, C, 2, (f) => {
      const d: [number, number][] = [];
      for (let y = 0; y < R; y++) {
        for (let x = 0; x < C; x++) {
          if ((x + y + f) % 2 === 0) d.push([y, x]);
        }
      }
      return d;
    }),
    interval: 500,
  };
}

function makeSpiral(): BrailleAnimation {
  const C = 4, R = 8, TRAIL = 6;
  // Build spiral path clockwise from outside
  const path: [number, number][] = [];
  let top = 0, bottom = R - 1, left = 0, right = C - 1;
  while (top <= bottom && left <= right) {
    for (let x = left; x <= right; x++) path.push([top, x]);
    top++;
    for (let y = top; y <= bottom; y++) path.push([y, right]);
    right--;
    if (top <= bottom) {
      for (let x = right; x >= left; x--) path.push([bottom, x]);
      bottom--;
    }
    if (left <= right) {
      for (let y = bottom; y >= top; y--) path.push([y, left]);
      left++;
    }
  }
  const total = path.length;
  return {
    frames: generateFrames(R, C, total, (f) => {
      const d: [number, number][] = [];
      for (let t = 0; t < TRAIL; t++) {
        const idx = (f - t + total) % total;
        d.push(path[idx]);
      }
      return d;
    }),
    interval: 60,
  };
}

function makeSparkle(): BrailleAnimation {
  const C = 4, R = 8, FRAMES = 12;
  // Deterministic pseudo-random using simple hash
  const hash = (seed: number) => {
    let h = seed * 2654435761;
    h = ((h >>> 16) ^ h) * 0x45d9f3b;
    h = ((h >>> 16) ^ h) * 0x45d9f3b;
    return ((h >>> 16) ^ h) >>> 0;
  };
  return {
    frames: generateFrames(R, C, FRAMES, (f) => {
      const d: [number, number][] = [];
      const count = 4 + (f % 3);
      for (let i = 0; i < count; i++) {
        const h = hash(f * 100 + i);
        d.push([(h % R), ((h >> 4) % C)]);
      }
      return d;
    }),
    interval: 120,
  };
}

function makeBounce(): BrailleAnimation {
  const C = 4, R = 8;
  // Ball bounces with gravity-like curve
  const positions = [0, 1, 3, 5, 7, 7, 5, 3, 1, 0];
  return {
    frames: generateFrames(R, C, positions.length, (f) => {
      const y = positions[f];
      return [[y, 1], [y, 2]];
    }),
    interval: 80,
  };
}

function makeWipe(): BrailleAnimation {
  const C = 4, R = 8;
  // Fill row by row top-down, then clear row by row top-down
  return {
    frames: generateFrames(R, C, R * 2, (f) => {
      const d: [number, number][] = [];
      if (f < R) {
        for (let y = 0; y <= f; y++)
          for (let x = 0; x < C; x++) d.push([y, x]);
      } else {
        for (let y = f - R; y < R; y++)
          for (let x = 0; x < C; x++) d.push([y, x]);
      }
      return d;
    }),
    interval: 60,
  };
}

function makeHeartbeat(): BrailleAnimation {
  const C = 6, R = 8;
  // Heart shape at different sizes
  const heartFull: [number, number][] = [
            [0, 1], [0, 2],         [0, 4], [0, 5],  // Hmps
    [1, 0], [1, 1], [1, 2], [1, 3], [1, 4], [1, 5],  // Wide
    [2, 0], [2, 1], [2, 2], [2, 3], [2, 4], [2, 5],  // Wide
            [3, 1], [3, 2], [3, 3], [3, 4],            // Taper
            [4, 1], [4, 2], [4, 3], [4, 4],            // Taper
                    [5, 2], [5, 3],                     // Point
                    [6, 2], [6, 3],                     // Point
  ];
  const heartMed: [number, number][] = [
            [1, 1], [1, 2],         [1, 4], [1, 5],
    [2, 0], [2, 1], [2, 2], [2, 3], [2, 4], [2, 5],
            [3, 1], [3, 2], [3, 3], [3, 4],
                    [4, 2], [4, 3],
  ];
  const heartSmall: [number, number][] = [
            [2, 1], [2, 2],         [2, 4], [2, 5],
            [3, 1], [3, 2], [3, 3], [3, 4],
                    [4, 2], [4, 3],
  ];
  const heartTiny: [number, number][] = [
    [3, 2], [3, 3],
  ];
  const seq = [
    [],          // empty
    heartTiny,   // tiny
    heartSmall,  // small
    heartMed,    // medium - lub
    heartFull,   // full
    heartMed,    // contract
    heartFull,   // full again - dub
    heartMed,    // fade
    heartSmall,  // fade
    heartTiny,   // fade
    [],          // empty
  ];
  return {
    frames: generateFrames(R, C, seq.length, (f) => seq[f]),
    interval: 120,
  };
}

function makeMatrix(): BrailleAnimation {
  const C = 6, R = 8, FRAMES = 16;
  const colSpeed = [2, 1, 3, 1, 2, 3];
  const colPhase = [0, 3, 1, 5, 2, 4];
  return {
    frames: generateFrames(R, C, FRAMES, (f) => {
      const d: [number, number][] = [];
      for (let c = 0; c < C; c++) {
        const y = ((f - colPhase[c]) * colSpeed[c]) % (R + 4);
        for (let t = 0; t < 3; t++) {
          const dy = y - t;
          if (dy >= 0 && dy < R) d.push([dy, c]);
        }
      }
      return d;
    }),
    interval: 80,
  };
}

function makeClock(): BrailleAnimation {
  const C = 4, R = 8;
  const cx = 1.5, cy = 3.5;
  const FRAMES = 8;
  return {
    frames: generateFrames(R, C, FRAMES, (f) => {
      const d: [number, number][] = [];
      // Center
      d.push([3, 1], [3, 2], [4, 1], [4, 2]);
      // Hand
      const angle = -Math.PI / 2 + (2 * Math.PI * f / FRAMES);
      for (let step = 1; step <= 3; step++) {
        const x = Math.round(cx + step * Math.cos(angle));
        const y = Math.round(cy + step * 2 * Math.sin(angle));
        d.push([y, x]);
      }
      return d;
    }),
    interval: 200,
  };
}

function makeFirework(): BrailleAnimation {
  const C = 4, R = 8;
  const cx = 1.5, cy = 3.5;
  const dirs = 8;
  const frames: [number, number][][] = [
    // Frame 0: center dot
    [[3, 1], [3, 2], [4, 1], [4, 2]],
    // Frames 1-4: expanding ring
    ...Array.from({ length: 4 }, (_, step) => {
      const d: [number, number][] = [];
      const radius = step + 1;
      for (let i = 0; i < dirs; i++) {
        const angle = (2 * Math.PI * i) / dirs;
        const x = Math.round(cx + radius * 0.8 * Math.cos(angle));
        const y = Math.round(cy + radius * 1.5 * Math.sin(angle));
        if (x >= 0 && x < C && y >= 0 && y < R) d.push([y, x]);
      }
      return d;
    }),
    // Frame 5: sparse outer
    (() => {
      const d: [number, number][] = [];
      for (let i = 0; i < dirs; i += 2) {
        const angle = (2 * Math.PI * i) / dirs;
        const x = Math.round(cx + 3 * Math.cos(angle));
        const y = Math.round(cy + 4 * Math.sin(angle));
        if (x >= 0 && x < C && y >= 0 && y < R) d.push([y, x]);
      }
      return d;
    })(),
    // Frame 6: empty
    [],
  ];
  return {
    frames: generateFrames(R, C, frames.length, (f) => frames[f]),
    interval: 120,
  };
}

function makeLoading(): BrailleAnimation {
  const C = 8, R = 4;
  // Loading bar fills left to right, then empties
  return {
    frames: generateFrames(R, C, C + 2, (f) => {
      const d: [number, number][] = [];
      const filled = f;
      for (let x = 0; x < Math.min(filled, C); x++) {
        for (let y = 0; y < R; y++) d.push([y, x]);
      }
      return d;
    }),
    interval: 120,
  };
}

function makeZigzag(): BrailleAnimation {
  const C = 4, R = 8, FRAMES = 8;
  return {
    frames: generateFrames(R, C, FRAMES, (f) => {
      const d: [number, number][] = [];
      for (let y = 0; y < R; y++) {
        const x = (y + f) % 2 === 0
          ? (y + f) % C
          : C - 1 - ((y + f) % C);
        d.push([y, x]);
        // thicker line
        if (x + 1 < C) d.push([y, x + 1]);
      }
      return d;
    }),
    interval: 100,
  };
}

// ═══════════════════════════════════════════════════════════════
// MINIGRID ADAPTATIONS (3×3 cell grid → 6×8 dot braille)
// ═══════════════════════════════════════════════════════════════

function makeMiniXPlus(): BrailleAnimation {
  return {
    frames: miniGridToFrames([
      new Set([k(0, 0), k(2, 0), k(1, 1), k(0, 2), k(2, 2)]),
      new Set([k(1, 0), k(0, 1), k(1, 1), k(2, 1), k(1, 2)]),
    ]),
    interval: 400,
  };
}

function makeMiniArrow(): BrailleAnimation {
  return {
    frames: miniGridToFrames([
      new Set([k(0, 1)]),
      new Set([k(0, 0), k(0, 1), k(1, 1), k(0, 2)]),
      new Set([k(1, 0), k(0, 1), k(1, 1), k(2, 1), k(1, 2)]),
      new Set([k(2, 0), k(0, 1), k(1, 1), k(2, 1), k(2, 2)]),
      new Set([k(1, 1), k(2, 1)]),
      new Set([k(2, 1)]),
      new Set<string>(),
    ]),
    interval: 160,
  };
}

function makeMiniArrowDown(): BrailleAnimation {
  return {
    frames: miniGridToFrames([
      new Set([k(1, 0)]),
      new Set([k(1, 0), k(0, 0), k(1, 1), k(2, 0)]),
      new Set([k(0, 1), k(1, 0), k(1, 1), k(1, 2), k(2, 1)]),
      new Set([k(0, 2), k(1, 0), k(1, 1), k(1, 2), k(2, 2)]),
      new Set([k(1, 1), k(1, 2)]),
      new Set([k(1, 2)]),
      new Set<string>(),
    ]),
    interval: 160,
  };
}

function makeMiniSpinner(): BrailleAnimation {
  const path: [number, number][] = [
    [0, 0], [1, 0], [2, 0], [2, 1], [2, 2], [1, 2], [0, 2], [0, 1],
  ];
  return {
    frames: miniGridToFrames(
      path.map((_, i) =>
        new Set([
          k(...path[i]),
          k(...path[(i - 1 + 8) % 8]),
          k(...path[(i - 2 + 8) % 8]),
        ])
      )
    ),
    interval: 100,
  };
}

function makeMiniCenterRipple(): BrailleAnimation {
  return {
    frames: miniGridToFrames([
      new Set([k(1, 1)]),
      new Set([k(1, 1), k(1, 0), k(0, 1), k(2, 1), k(1, 2)]),
      new Set([k(0, 0), k(1, 0), k(2, 0), k(0, 1), k(1, 1), k(2, 1), k(0, 2), k(1, 2), k(2, 2)]),
      new Set([k(0, 0), k(1, 0), k(2, 0), k(0, 1), k(2, 1), k(0, 2), k(1, 2), k(2, 2)]),
      new Set([k(0, 0), k(2, 0), k(0, 2), k(2, 2)]),
      new Set<string>(),
    ]),
    interval: 300,
  };
}

function makeMiniFull(): BrailleAnimation {
  return {
    frames: miniGridToFrames([
      new Set([
        k(0, 0), k(1, 0), k(2, 0),
        k(0, 1), k(1, 1), k(2, 1),
        k(0, 2), k(1, 2), k(2, 2),
      ]),
    ]),
    interval: 1000,
  };
}

function makeMiniXMark(): BrailleAnimation {
  return {
    frames: miniGridToFrames([
      new Set([k(0, 0), k(2, 0), k(1, 1), k(0, 2), k(2, 2)]),
    ]),
    interval: 1000,
  };
}

function makeMiniBars(): BrailleAnimation {
  return {
    frames: miniGridToFrames([
      new Set([k(0, 0), k(0, 1), k(0, 2), k(2, 0), k(2, 1), k(2, 2)]),
    ]),
    interval: 1000,
  };
}

function makeMiniIdle(): BrailleAnimation {
  return {
    frames: miniGridToFrames([new Set<string>()]),
    interval: 1000,
  };
}

// ═══════════════════════════════════════════════════════════════
// REGISTRY
// ═══════════════════════════════════════════════════════════════

const animationBuilders: Record<AnimationType, () => BrailleAnimation> = {
  'dots': () => dots,
  'snake': makeSnake,
  'rain': makeRain,
  'wave': makeWave,
  'pulse': makePulse,
  'scan': makeScan,
  'dna': makeDna,
  'cascade': makeCascade,
  'orbit': makeOrbit,
  'breathe': makeBreathe,
  'checkerboard': makeCheckerboard,
  'spiral': makeSpiral,
  'sparkle': makeSparkle,
  'bounce': makeBounce,
  'wipe': makeWipe,
  'heartbeat': makeHeartbeat,
  'matrix': makeMatrix,
  'clock': makeClock,
  'firework': makeFirework,
  'loading': makeLoading,
  'zigzag': makeZigzag,
  'x-plus': makeMiniXPlus,
  'arrow': makeMiniArrow,
  'arrow-down': makeMiniArrowDown,
  'spinner': makeMiniSpinner,
  'center-ripple': makeMiniCenterRipple,
  'full': makeMiniFull,
  'x-mark': makeMiniXMark,
  'bars': makeMiniBars,
  'idle': makeMiniIdle,
};

// Cache built animations
const cache = new Map<AnimationType, BrailleAnimation>();

export function getAnimation(type: AnimationType): BrailleAnimation {
  let anim = cache.get(type);
  if (!anim) {
    const builder = animationBuilders[type];
    if (!builder) throw new Error(`Unknown animation type: ${type}`);
    anim = builder();
    cache.set(type, anim);
  }
  return anim;
}

export function getAnimationTypes(): AnimationType[] {
  return Object.keys(animationBuilders) as AnimationType[];
}

export { type AnimationType, type BrailleAnimation } from './types.js';
