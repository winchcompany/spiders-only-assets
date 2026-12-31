// What the legs wear. It is paint in the fur, not a second mesh.
import { nearLine } from './markings.js';
import { mix } from '../../lib/core.js';

const SOOT = [24, 20, 24];

const WELT = 0.33;

const yarn = (D) => (D[2] ? pale(D) : SOOT);

const pale = (D) => (D[1][0] + D[1][1] + D[1][2] > 200 ? D[1] : D[2] ? [143, 134, 120] : D[0]);

/**
 * [name, (v: 0 hip to 1 tip, a: 0 to 1 around, h: the hair, D: [skin, second color, is it dark]) => 0 for bare fur, or [r, g, b, strength]].
 * A leg is about three times as long as it is around, so v * 3.2 and a are equal steps.
 */
export const LEGWEAR = [
  ['Bare legs'],
  [
    'Striped stockings',
    (v, a, h, D) =>
      v < WELT
        ? 0
        : v < WELT + 0.03
          ? [...SOOT, 1]
          : Math.floor((v - WELT - 0.03) * 15) % 2
            ? [...SOOT, 1]
            : [...pale(D), 0.92],
  ],
  [
    'Fishnets',
    (v, a, h, D) =>
      v < WELT
        ? 0
        : v < WELT + 0.045
          ? [...yarn(D), 1]
          : v > 0.965
            ? [...yarn(D), 1]
            : nearLine(v * 3.2 * 2.1 + a * 4, 0.085) || nearLine(v * 3.2 * 2.1 - a * 4, 0.085)
              ? [...yarn(D), 1]
              : [...D[0], 0.95],
  ],
  [
    'Lace stockings',
    (v, a, h, D) => {
      const i = a * 5,
        u = i - Math.floor(i) - 0.5,
        top = WELT - 0.035 * Math.sqrt(Math.max(0, 1 - 4 * u * u));
      if (v < top) return 0;
      const L = D[2] ? pale(D) : SOOT;
      if (v < top + 0.018 || (v > WELT + 0.075 && v < WELT + 0.095)) return [...L, 1];
      if (v < WELT + 0.095) return Math.hypot(u, (v - WELT - 0.035) * 13) < 0.26 ? [...D[0], 0.8] : [...L, 1];
      const r = v * 3.2 * 3 + (Math.floor(i) % 2) * 0.5,
        w = r - Math.floor(r) - 0.5,
        d = Math.hypot(u, w),
        t = Math.atan2(w, u);
      return d < 0.38 && d > 0.08 && Math.abs(Math.cos(t * 2)) > 0.35
        ? [...L, 1]
        : [...D[0].map((n, k) => mix(n * 0.55, L[k], 0.3)), 0.9];
    },
  ],
  [
    'Torn tights',
    (v, a, h, D) => {
      if (v < 0.12) return 0;
      for (const [y, x, r, s] of [
        [0.3, 0.3, 0.13, 0.035],
        [0.42, 0.72, 0.16, 0.05],
        [0.6, 0.2, 0.15, 0.04],
        [0.71, 0.62, 0.12, 0.03],
        [0.22, 0.85, 0.1, 0.03],
      ]) {
        let q = a - x;
        q -= Math.round(q);
        const d = Math.hypot(q / r, (v - y) / s) + (h - 0.5) * 0.35;
        if (d < 1)
          return Math.abs(((((v - y) / s) * 2.2 + 9) % 1) - 0.5) < 0.13 ? [...SOOT, 0.9] : [...D[0], 1];
        if (d < 1.25) return [8, 6, 8, 1];
        if (Math.abs(q) < 0.022 && v > y && v < y + 0.15) return [...D[0], 0.7];
      }
      return [...SOOT, 0.96];
    },
  ],
  [
    'Bones',
    (v, a, h, D) => {
      let q = a - 0.25;
      q -= Math.round(q);
      const J = [0.06, 0.34, 0.6, 0.8, 0.99];
      for (let i = 0; i < 4; i++)
        if (v >= J[i] && v < J[i + 1]) {
          const t = (v - J[i]) / (J[i + 1] - J[i]),
            e = Math.min(t, 1 - t) * (J[i + 1] - J[i]) * 3.2;
          if (e < 0.05) break;
          const w = e < 0.2 ? 0.2 - (e - 0.05) * 0.55 : 0.105;
          if (e < 0.12 && Math.abs(q) < 0.045) break;
          if (Math.abs(q) < w) return [...pale(D), 0.95];
          break;
        }
      return [...SOOT, 0.9];
    },
  ],

  [
    'Straps',
    (v, a, h, D) => {
      const L = D[2] ? pale(D) : SOOT;
      for (const y of [0.14, 0.24, 0.34]) {
        const d = Math.abs(v - y);
        if (d < 0.024) {
          const q = Math.abs(a - 0.25);
          return q < 0.09 && (q > 0.05 || d > 0.014) ? [176, 172, 168, 1] : [...L, 1];
        }
      }
      let q = a - 0.75;
      q -= Math.round(q);
      return Math.abs(q) < 0.035 && v > 0.14 && v < 0.34 ? [...L, 1] : 0;
    },
  ],
  [
    'Rainbow socks',
    (v, a) => {
      if (v < 0.3) return 0;
      const C = [
        [150, 54, 48],
        [178, 106, 40],
        [182, 158, 60],
        [70, 118, 66],
        [52, 96, 138],
        [100, 66, 132],
      ];
      if (v < 0.335) return [176, 168, 148, 1];
      return [...C[Math.floor((v - 0.335) * 16) % 6], 1];
    },
  ],
  [
    'Argyle socks',
    (v, a) => {
      if (v < 0.36) return 0;
      if (v < 0.4) return [52, 58, 46, 1];
      const y = v * 3.2 * 2,
        x = a * 4,
        f = (n) => Math.abs(n - Math.floor(n) - 0.5) * 2,
        d = f(x) + f(y),
        k = (Math.floor(x) + Math.floor(y)) % 2;
      const l = Math.abs(f(x + 0.5) + f(y + 0.5) - 1) < 0.07;
      return l ? [190, 178, 140, 1] : d < 1 ? (k ? [126, 58, 48, 1] : [150, 124, 72, 1]) : [70, 82, 62, 1];
    },
  ],
];
