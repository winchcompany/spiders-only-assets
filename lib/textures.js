// Textures, painted on small canvases when the page loads. No picture files.
import { mix, pick, random, seeded } from './core.js';
import { texture } from './look.js';

export const GRID = seeded(1, () => new Float32Array(65536).map(() => Math.random()));

/**
 * Smooth noise that repeats every p steps, for grain, stains and marble.
 */
export const noise = (x, y, p = 8, s = 0) => {
  const i = Math.floor(x),
    j = Math.floor(y),
    a = x - i,
    b = y - j,
    u = a * a * (3 - 2 * a),
    v = b * b * (3 - 2 * b),
    h = (q, w) => GRID[((((w % p) + p) % p) * 251 + (((q % p) + p) % p) * 17 + s * 7919) & 65535];
  return mix(mix(h(i, j), h(i + 1, j), u), mix(h(i, j + 1), h(i + 1, j + 1), u), v);
};

/**
 * A picture made one dot at a time: f(x, y) gives [r, g, b]. after() can paint on top.
 */
export const dots = (w, h, f, after) =>
  texture(w, h, (x) => {
    const im = x.createImageData(w, h),
      d = im.data;
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const c = f(i, j),
          o = (j * w + i) * 4;
        d[o] = c[0];
        d[o + 1] = c[1];
        d[o + 2] = c[2];
        d[o + 3] = 255;
      }
    x.putImageData(im, 0, 0);
    after?.(x, w, h);
  });

export const shade = (c, k) => [c[0] * k, c[1] * k, c[2] * k];

export const mixRgb = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];

/**
 * A thin crack that wanders.
 */
export const crack = (x, X, Y, a, n, c) => {
  x.fillStyle = c;
  for (let i = 0; i < n; i++) {
    x.fillRect(X | 0, Y | 0, 1, 1);
    a += random(-0.5, 0.5);
    X += Math.cos(a);
    Y += Math.sin(a);
  }
};

/**
 * Loose dirt.
 */
export const speckle = (x, w, h, n, c) => {
  for (let i = 0; i < n; i++) {
    x.fillStyle = pick(c);
    const s = Math.random() < 0.85 ? 1 : random(2, 6);
    x.fillRect(random(0, w) | 0, random(0, h) | 0, s, s);
  }
};

/**
 * A plank with a knot in it.
 */
export const woodGrain = dots(
  64,
  128,
  (x, y) => {
    const w = noise(x / 16, y / 40, 64, 1) * 7 + noise(x / 8, y / 64, 64, 2) * 3,
      kx = x - 40,
      ky = (y - 70) / 2.6,
      k = Math.hypot(kx, ky),
      ring = k < 13 ? k * 1.5 : x * 0.55 + w + Math.max(0, 20 - k) * 0.5,
      g = 0.5 + 0.5 * Math.sin(ring * 1.9),
      p = noise(x * 1.0, y / 9, 64, 3);
    let c = mixRgb([66, 46, 29], [118, 88, 58], g * 0.55 + p * 0.4);
    if (k < 2.6) c = [34, 22, 13];
    return shade(c, (x % 32 < 1 ? 0.5 : 1) * (0.86 + noise(x / 2, y / 26, 64, 4) * 0.28));
  },
  (x) => speckle(x, 64, 128, 90, ['#0004', '#ffffff12']),
);

/**
 * Brushed metal with rust.
 */
export const metalSheet = dots(
  64,
  64,
  (x, y) => {
    const m = noise(x / 2, y / 24, 64, 1) * 0.5 + noise(x / 9, y / 9, 64, 2) * 0.5,
      q = noise(x / 10, y / 10, 64, 7);
    let c = shade([146, 150, 142], 0.76 + m * 0.4);
    if (q > 0.86) c = mixRgb(c, [96, 52, 24], Math.min(1, (q - 0.86) * 12));
    return c;
  },
  (x) => {
    for (let i = 0; i < 9; i++) {
      x.fillStyle = '#ffffff22';
      x.fillRect(random(0, 50) | 0, random(0, 64) | 0, random(4, 14) | 0, 1);
    }
  },
);

/**
 * Soil.
 */
export const dirt = texture(16, 16, (x) => {
  x.fillStyle = '#8a6a3c';
  x.fillRect(0, 0, 16, 16);
  speckle(x, 16, 16, 110, ['#0005', '#d0a86444']);
});

/**
 * Black plastic and iron.
 */
export const darkGrain = texture(16, 16, (x) => {
  x.fillStyle = '#2a211b';
  x.fillRect(0, 0, 16, 16);
  speckle(x, 16, 16, 60, ['#0006', '#5a463555']);
});

export const white = texture(2, 2, (x) => {
  x.fillStyle = '#fff';
  x.fillRect(0, 0, 2, 2);
});

/**
 * Worn velvet.
 */
export const velvet = dots(
  64,
  64,
  (x, y) => {
    const n = noise(x / 9, y / 9, 64, 1) * 0.6 + noise(x / 2, y / 5, 64, 2) * 0.4;
    return shade([64, 96, 86], 0.62 + n * 0.72);
  },
  (x) => speckle(x, 64, 64, 70, ['#0004', '#9fd0c01c']),
);

/**
 * Cardboard, also used for paper and lampshades.
 */
export const card = dots(
  64,
  64,
  (x, y) =>
    shade(
      [150, 115, 72],
      (0.76 + noise(x / 14, y / 14, 64, 1) * 0.3 + noise(x, y / 8, 64, 2) * 0.14) * (x % 4 < 1 ? 0.93 : 1),
    ),
  (x) => {
    speckle(x, 64, 64, 60, ['#0003', '#e8c99022']);
    for (let i = 0; i < 3; i++)
      crack(x, random(0, 64), random(0, 64), random(0, 6), random(8, 24) | 0, '#5b432a88');
  },
);

/**
 * Knitted wool.
 */
export const knit = dots(32, 32, (x, y) => {
  const v = ((x % 8) - 4) * (x % 8 < 4 ? -1 : 1),
    q = (y + v) % 6;
  return shade(
    [150, 140, 120],
    (q < 1 ? 0.45 : q < 3 ? 1.08 : 0.86) * (0.8 + noise(x, y, 32, 1) * 0.35) * (x % 8 < 1 ? 0.55 : 1),
  );
});

/**
 * Glazed pottery.
 */
export const clay = dots(
  64,
  64,
  (x, y) =>
    shade([190, 186, 176], 0.8 + noise(x / 10, y / 10, 64, 1) * 0.22 + noise(x / 2, y / 2, 64, 2) * 0.1),
  (x) => {
    for (let i = 0; i < 4; i++)
      crack(x, random(0, 64), random(0, 64), random(0, 6), random(10, 30) | 0, '#6a5f4c');
  },
);

/**
 * Three frames of a television with no signal.
 */
export const tvStatic = [0, 1, 2].map(() =>
  texture(64, 48, (x) => {
    for (let j = 0; j < 48; j++)
      for (let i = 0; i < 64; i++) {
        const v = random(30, 215) | 0;
        x.fillStyle = `rgb(${(v * 0.8) | 0},${(v * 0.92) | 0},${v})`;
        x.fillRect(i, j, 1, 1);
      }
  }),
);
