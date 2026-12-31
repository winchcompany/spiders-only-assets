// Fur and eyes, painted dot by dot.
import { clamp, mix, random, rgb } from '../../lib/core.js';
import { EYES, skinAt } from './body.js';
import { MARKINGS, markingAt } from './markings.js';
import { texture } from '../../lib/look.js';
import { LEGWEAR } from './stockings.js';

const INK = [20, 16, 17];

const SKIN_W = 192;

const SKIN_H = 256;

const HAIR_W = 128;

const HAIR_H = 192;

let skinMap = null;

/**
 * Hair lies along the body, so color changes in thin streaks, with bigger worn patches underneath.
 * Returns (x, y) => [this hair, this patch], both 0 to 1.
 */
export const strands = (W, H_, w, h) => {
  const L = [],
    P = [],
    pw = 9,
    ph = 13;
  for (let i = 0; i < Math.ceil(W / w) * Math.ceil(H_ / h + 1); i++) L.push(Math.random());
  for (let i = 0; i < pw * (ph + 1); i++) P.push(Math.random());
  const O = Array.from({ length: Math.ceil(W / w) }, () => random(0, h) | 0),
    n = Math.ceil(W / w);
  return (x, y) => {
    const c = (x / w) | 0,
      u = (x / W) * pw,
      v = (y / H_) * (ph - 1),
      a = u | 0,
      b = v | 0,
      f = u - a,
      e = v - b,
      g = (q, z) => P[z * pw + (q % pw)];
    return [
      L[(((y + O[c]) / h) | 0) * n + c],
      mix(mix(g(a, b), g(a + 1, b), f), mix(g(a, b + 1), g(a + 1, b + 1), f), e),
    ];
  };
};

/**
 * The fur, painted dot by dot. Every pixel knows where it sits on the body, so markings follow the shape instead of being pressed on from above.
 */
export function pelt(c, c2, pat) {
  if (!skinMap) {
    skinMap = new Float32Array(SKIN_W * SKIN_H * 4);
    for (let y = 0; y < SKIN_H; y++)
      for (let x = 0; x < SKIN_W; x++)
        skinMap.set(skinAt(1 - (y + 0.5) / SKIN_H, ((x + 0.5) / SKIN_W) * Math.PI * 2), (y * SKIN_W + x) * 4);
  }
  const F = strands(HAIR_W, HAIR_H, 1, 6),
    o_ = (MARKINGS[pat] || MARKINGS[0])[2] || {},
    mk = markingAt(pat, c, c2),
    A0 = rgb(c),
    B = rgb(c2),
    A1 = o_.ink ? [15, 12, 14] : A0,
    near =
      o_.wrap && !o_.ink && o_.near !== 0
        ? clamp(1.35 - Math.hypot(...A1.map((v, n) => v - B[n])) / 130, 0, 1) * 0.6
        : 0;
  return texture(SKIN_W, SKIN_H, (x) => {
    const im = x.createImageData(SKIN_W, SKIN_H),
      d = im.data;
    for (let i = 0; i < SKIN_W * SKIN_H; i++) {
      const X = skinMap[i * 4],
        Y = skinMap[i * 4 + 1],
        Z = skinMap[i * 4 + 2],
        cs = skinMap[i * 4 + 3],
        [h, w] = F((((i % SKIN_W) * HAIR_W) / SKIN_W) | 0, ((((i / SKIN_W) | 0) * HAIR_H) / SKIN_H) | 0),
        ax = Math.abs(X),
        A = Z > 0.4 ? A1 : A0;

      let k =
          Z > 0.45
            ? 0.3 + 0.5 * clamp(cs + 0.25, 0, 1)
            : Z > 0.12
              ? 0.1
              : 0.2 + 0.55 * clamp((Y - 1.35) / 0.75, 0, 1),
        q = 0,
        m = null;
      if (Z > 0.45) {
        m = mk(X, Y, Z, h);
        if (m && m[3] < 0) {
          m = null;
          k *= 0.4;
        } else if (!m) k *= 1 - near;

        if (!m && !o_.ink && o_.line !== 0 && Math.abs(Z - 0.78 - ax * 0.35) < 0.07 + h * 0.05 && cs > -0.55)
          q = 1;
      } else if (Z < 0.12) {
        let sock = 9;
        for (const e of EYES) sock = Math.min(sock, Math.hypot(ax - e[0], Y - e[1], Z - e[2]) / e[3]);
        if (sock < 1.28) k = 0.04;
        else if (Z < -1.1 && Y < 1.12 && ax > 0.2) q = h > 0.5 ? 1 : 0;
        else if (o_.head) {
          m = o_.head(X, Y, Z, h);
          if (m && !Array.isArray(m)) m = [...B, 1];
        }
      }
      k *= 1 - 0.45 * clamp((w - 0.45) * 2, 0, 1);
      k *= 0.6 + h * 0.44;
      if (cs < -0.3) k *= clamp(1 + (cs + 0.3) * 1.3, 0.15, 1);
      for (let n = 0; n < 3; n++)
        d[i * 4 + n] = m
          ? mix(A[n] * 0.5, m[n], m[3] * (0.62 + h * 0.34))
          : q
            ? mix(INK[n], B[n], 0.26 + h * 0.34)
            : mix(INK[n], A[n], k);
      d[i * 4 + 3] = 255;
    }
    x.putImageData(im, 0, 0);
  });
}

/**
 * Bands down a leg with ragged fur edges: [color, where it ends].
 */
const bands = (Q, c, c2) =>
  texture(64, 128, (x) => {
    const im = x.createImageData(64, 128),
      d = im.data,
      C = {
        c: [0, 1, 2].map((n) => mix(INK[n], rgb(c)[n], 0.62)),
        d: [0, 1, 2].map((n) => mix(INK[n], rgb(c)[n], 0.26)),
        p: [0, 1, 2].map((n) => mix(INK[n], rgb(c2)[n], 0.54)),
        k: INK,
      },
      F = strands(64, 128, 2, 5),
      J = Array.from({ length: 32 }, () => random(-0.022, 0.022));
    for (let y = 0; y < 128; y++)
      for (let X = 0; X < 64; X++) {
        const v = 1 - y / 128 + J[X >> 1],
          [h] = F(X, y),
          q = C[Q.find((e) => v < e[1])[0]],
          k = h < 0.25 ? 0.42 : h < 0.5 ? 0.2 : 0,
          l = h > 0.9 ? 0.1 : 0,
          i = (y * 64 + X) * 4;
        for (let n = 0; n < 3; n++) d[i + n] = (q[n] + (INK[n] - q[n]) * k) * (1 - l) + 246 * l;
        d[i + 3] = 255;
      }
    x.putImageData(im, 0, 0);
  });

/**
 * Stockings painted into the leg fur. Finer than bands(), because a net needs thin threads.
 */
const stocking = (f, c, c2) =>
  texture(96, 256, (x) => {
    const W_ = 96,
      H_ = 256,
      im = x.createImageData(W_, H_),
      d = im.data,
      A = rgb(c),
      B = rgb(c2),
      dark = A[0] + A[1] + A[2] < 230,
      D = [A.map((n, i) => mix(INK[i], n, dark ? 0.9 : 0.7)), B.map((n, i) => mix(INK[i], n, 0.78)), dark],
      up = A.map((n, i) => mix(INK[i], n, 0.62)),
      low = A.map((n, i) => mix(INK[i], n, 0.26)),
      F = strands(W_, H_, 3, 9),
      J = Array.from({ length: 32 }, () => random(-0.012, 0.012));
    for (let y = 0; y < H_; y++)
      for (let X = 0; X < W_; X++) {
        const v = 1 - (y + 0.5) / H_,
          [h, w] = F(X, y),
          q = f(v, (X + 0.5) / W_, h, D),
          g = v + J[(X / 3) | 0] < 0.36 ? up : low,
          k = h < 0.25 ? 0.42 : h < 0.5 ? 0.2 : 0,
          i = (y * W_ + X) * 4,
          s = 0.8 + h * 0.2 - 0.16 * clamp((w - 0.5) * 2, 0, 1);
        for (let n = 0; n < 3; n++) {
          const u = g[n] + (INK[n] - g[n]) * k;
          d[i + n] = q ? mix(u, q[n] * s, q[3]) : u;
        }
        d[i + 3] = 255;
      }
    x.putImageData(im, 0, 0);
  });

export const legFur = (c, c2, wear = 0) =>
  LEGWEAR[wear]?.[1]
    ? stocking(LEGWEAR[wear][1], c, c2)
    : bands(
        [
          ['c', 0.36],
          ['d', 0.43],
          ['p', 0.47],
          ['k', 0.52],
          ['d', 0.64],
          ['p', 0.675],
          ['k', 0.72],
          ['d', 0.86],
          ['k', 2],
        ],
        c,
        c2,
      );

export const feelerFur = (c, c2) =>
  bands(
    [
      ['d', 0.3],
      ['c', 0.5],
      ['p', 0.66],
      ['p', 0.8],
      ['k', 2],
    ],
    c,
    c2,
  );

export const lidFur = (c) =>
  texture(32, 32, (x) => {
    const A = rgb(c);
    for (let j = 0; j < 32; j++)
      for (let i = 0; i < 32; i++) {
        const k = random(0.12, 0.42);
        x.fillStyle = `rgb(${[0, 1, 2].map((n) => mix(INK[n], A[n], k) | 0)})`;
        x.fillRect(i, j, 1, 1);
      }
  });

/**
 * Jaws: short matte fur, dark at the root and the tip.
 */
export const jawFur = (a = '#2fb8a0', b = '#16584e') =>
  texture(32, 64, (x) => {
    const A = rgb(a),
      B_ = rgb(b),
      F = strands(32, 64, 1, 5);
    for (let j = 0; j < 64; j++)
      for (let i = 0; i < 32; i++) {
        const [h] = F(i, j),
          k = 1 - j / 63 + (h - 0.5) * 0.16,
          m = clamp((k - 0.12) * 7, 0, 1) * clamp((0.86 - k) * 7, 0, 1) * (0.5 + h * 0.5);
        x.fillStyle = `rgb(${[0, 1, 2].map((n) => mix(INK[n], mix(B_[n], A[n], h), m * 0.92) | 0)})`;
        x.fillRect(i, j, 1, 1);
      }
  });

/**
 * Fangs run from the mouth color to a pale tip.
 */
export const fangPaint = (a = '#2fb8a0') =>
  texture(4, 32, (x) => {
    const A = rgb(a),
      P = [214, 196, 154];
    for (let j = 0; j < 32; j++) {
      const k = clamp((1 - j / 31 - 0.3) / 0.34, 0, 1);
      x.fillStyle = `rgb(${[0, 1, 2].map((n) => mix(A[n] * 0.82, P[n], k) | 0)})`;
      x.fillRect(0, j, 4, 1);
    }
  });

/**
 * An iris with rays and a slit.
 */
const slitEye = (iris) =>
  texture(64, 64, (x) => {
    const im = x.createImageData(64, 64),
      d = im.data,
      A = [1, 3, 5].map((i) => parseInt(iris.slice(i, i + 2), 16)),
      L = Array.from({ length: 64 }, () => random(0.6, 1));
    for (let j = 0; j < 64; j++)
      for (let i = 0; i < 64; i++) {
        const u = (i - 31.5) / 32,
          v = (j - 33) / 32,
          r = Math.hypot(u, v),
          a = ((Math.atan2(v, u) / 6.2832 + 0.5) * 63.9) | 0,
          slit = Math.abs(u) < 0.1 * Math.sqrt(Math.max(0, 1 - (v / 0.62) ** 2)),
          k =
            slit || r > 0.72
              ? 0
              : Math.min(1, (0.72 - r) * 7) * (v < -0.12 ? 0.72 : 1) * L[a] * (r > 0.6 ? 0.6 : 0.95),
          o = (j * 64 + i) * 4;
        for (let n = 0; n < 3; n++) d[o + n] = Math.min(255, A[n] * k * 1.25 + 5);
        d[o + 3] = 255;
      }
    x.putImageData(im, 0, 0);
    x.fillStyle = '#f4f8ff';
    x.beginPath();
    x.arc(22, 21, 4.2, 0, 7);
    x.fill();
  });

/**
 * Eyes. One round light in each, never two. 0 cute, 1 grumpy, 2 slit, 3 light from below, 4 ringed, 5 starry, 6 heart.
 */
export const eyePaint = (n, k) =>
  n === 2
    ? slitEye(k || '#d8741c')
    : texture(64, 64, (x) => {
        const drawDot = (a, b, r, c = '#ffffff') => {
          x.fillStyle = c;
          x.beginPath();
          x.arc(a, b, r, 0, 7);
          x.fill();
        };
        x.fillStyle = '#040405';
        x.fillRect(0, 0, 64, 64);

        if (n === 1) {
          drawDot(32, 37, 21, k || '#b8742a');
          drawDot(32, 37, 18.5, '#00000055');
          drawDot(32, 38, 12.5, '#040405');
          return drawDot(26, 37, 3.4);
        }
        if (n === 4) {
          drawDot(32, 33, 24, k || '#d8941c');
          drawDot(32, 33, 19, '#040405');
        }
        if (n === 5)
          for (const [a, b, r] of [
            [18, 40, 1.6],
            [27, 50, 1.3],
            [38, 43, 2],
            [47, 33, 1.5],
            [44, 19, 1.2],
            [31, 30, 1.2],
            [52, 45, 1.2],
            [37, 56, 1.3],
            [13, 28, 1.2],
          ])
            drawDot(a, b, r, k || '#cfe0ff');
        if (n === 6) {
          x.fillStyle = '#ffffff';
          x.beginPath();
          x.moveTo(24, 33);
          x.bezierCurveTo(8, 22, 14, 10, 24, 18);
          x.bezierCurveTo(34, 10, 40, 22, 24, 33);
          x.fill();
        } else n === 3 ? drawDot(24, 40, 5.5) : drawDot(23, 21, 8.5);
      });
