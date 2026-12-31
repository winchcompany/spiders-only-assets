// Small helpers that everything else uses.
import * as T from 'three';

export const vec = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
export const random = (a, b) => a + Math.random() * (b - a);
export const pick = (list) => list[Math.floor(Math.random() * list.length)];
export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
export const mix = (a, b, k) => a + (b - a) * k;

export const smoothstep = (a, b, v) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

/** '#ff8800' to [255, 136, 0]. */
export const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** Blend two hex colors, k from 0 to 1. */
export const mixHex = (a, b, k) => {
  const [p, q] = [rgb(a), rgb(b)];
  return '#' + p.map((v, i) => Math.round(mix(v, q[i], clamp(k, 0, 1))).toString(16).padStart(2, '0')).join('');
};

/**
 * Run f with dice that always land the same way for the same seed.
 * Every hair, scuff and loose thread is random, but a model has to look the
 * same each time it's built. While f runs, Math.random() is a small seeded
 * generator (mulberry32). Afterwards the real one is back.
 */
export function seeded(seed, f) {
  const real = Math.random;
  let a = Math.imul(seed ^ 0x9e3779b9, 0x85ebca6b) >>> 0;
  Math.random = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  try {
    return f();
  } finally {
    Math.random = real;
  }
}

/**
 * Read a table of rows [position, a, b, c...] at any position in between.
 * The curve is halfway between a straight line and an S, which keeps a body
 * from looking like stacked cones.
 */
export const keyAt = (rows, at) => {
  let i = 0;
  while (i < rows.length - 2 && rows[i + 1][0] < at) i++;
  const [a, b] = [rows[i], rows[i + 1]];
  const k = clamp((at - a[0]) / (b[0] - a[0]), 0, 1);
  const eased = mix(k, k * k * (3 - 2 * k), 0.5);
  return a.map((v, n) => (n ? mix(v, b[n], eased) : at));
};
