// Markings on the back end. Zebra, peacock and skeleton are real jumping spiders:
// Salticus scenicus, Maratus volans and Maratus sceletus.
import { clamp, keyAt, mix, mixHex, rgb } from '../../lib/core.js';
import { TORSO } from './body.js';

const ABDOMEN = { y: 1.29, z: 1.42, rx: 1.05, ry: 0.9, rz: 1.15 };

const STICKER = (() => {
  const n = [0.8, 0.6],
    q = Math.hypot(n[0] * ABDOMEN.ry, n[1] * ABDOMEN.rz);
  return { y: ABDOMEN.y + (ABDOMEN.ry ** 2 * n[0]) / q, z: ABDOMEN.z + (ABDOMEN.rz ** 2 * n[1]) / q, n };
})();

let lengths = null;

/**
 * How far back a ring lies, 0 at the waist to 1 at the tail, measured over the skin.
 */
function farBack(z) {
  if (!lengths) {
    lengths = [0];
    let y = 0;
    for (let i = 0; i <= 64; i++) {
      const Z = 0.45 + (i / 64) * 2.13,
        Y = keyAt(TORSO, Z)[3];
      if (i) lengths.push(lengths[i - 1] + Math.hypot(2.13 / 64, Y - y));
      y = Y;
    }
  }
  const f = clamp((z - 0.45) / 2.13, 0, 1) * 64,
    i = Math.min(63, f | 0);
  return mix(lengths[i], lengths[i + 1], f - i) / lengths[64];
}

const SIZE = 128;

/**
 * What a marking does at one point of the skin: null, or [r, g, b, strength].
 * A picture is a sticker centered on the slope you see from behind. A pattern is wrapped around the body.
 */
export function markingAt(pat, c, c2) {
  const M = MARKINGS[pat] || MARKINGS[0],
    o = M[2] || {},
    B = rgb(c2),
    A = rgb(c);
  if (o.wrap) {
    const f = o.wrap;
    return (X, Y, Z, h) => {
      const a = Math.atan2(X / ABDOMEN.rx, (Y - ABDOMEN.y) / ABDOMEN.ry) / Math.PI,
        l = farBack(Z + (h - 0.5) * 0.05);
      if (o.thin && h > (0.92 - l) * 5) return null;
      const q = f(a, l, X, Y, Z, A);
      return q ? (Array.isArray(q) ? q : [...B, q === true ? 1 : q]) : null;
    };
  }
  const N = SIZE,
    canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const x = canvas.getContext('2d', { willReadFrequently: true });
  x.scale(N / 64, N / 64);
  M[1](x, c2, c);
  const P = x.getImageData(0, 0, N, N).data,
    al = (u, v) => (u < 0 || v < 0 || u >= N || v >= N ? 0 : P[(v * N + u) * 4 + 3]),
    [ny, nz] = STICKER.n;
  return (X, Y, Z, h) => {
    if (o.belly && Y < 1.05) {
      const u = Math.floor(((32 + X * 36) * N) / 64),
        v = Math.floor(((32 + (Z - 1.5) * 36 + (h - 0.5) * 1.5) * N) / 64);
      return al(u, v) > 110 ? [224, 20, 16, 1] : null;
    }
    const y = Y - STICKER.y,
      z = Z - STICKER.z,
      out = y * ny + z * nz,
      down = z * ny - y * nz,
      far = Math.hypot(X, y, z);
    if (far > 1.75 || out < -1.5) return null;

    const flat = Math.hypot(X, down) || 1,
      k = ((2 * Math.asin(Math.min(1, far / 2))) / flat) * 29,
      u = Math.floor(((32 + X * k) * N) / 64),
      v = Math.floor(((32 + down * k + (h - 0.5) * (o.fine ? 1.2 : 3.2)) * N) / 64);
    const g = al(u, v);
    if (g > 110) {
      const i = (v * N + u) * 4;
      return h < 0.07 ? null : [P[i], P[i + 1], P[i + 2], (g / 255) * (h < 0.3 ? 0.66 : h < 0.5 ? 0.86 : 1)];
    }
    return al(u + 3, v) > 110 || al(u - 3, v) > 110 || al(u, v + 3) > 110 || al(u, v - 3) > 110
      ? [0, 0, 0, -1]
      : null;
  };
}

const drawShape = (x, c, ...p) => {
  x.fillStyle = c;
  x.beginPath();
  for (let i = 0; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]);
  x.fill();
};

const drawSpot = (x, c, a, b, r, s = r, t = 0) => {
  x.fillStyle = c;
  x.beginPath();
  x.ellipse(a, b, r, s, t, 0, 7);
  x.fill();
};

const drawLine = (x, c, w, ...p) => {
  x.strokeStyle = c;
  x.lineWidth = w;
  x.lineCap = x.lineJoin = 'round';
  x.beginPath();
  for (let i = 0; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]);
  x.stroke();
};

export const nearLine = (q, w) => Math.abs(q - Math.floor(q) - 0.5) > 0.5 - w;

const drawStar = (x, c, a, b, r, n = 5, k = 0.45) => {
  x.fillStyle = c;
  x.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const t = (i * Math.PI) / n - Math.PI / 2,
      q = i % 2 ? r * k : r;
    x.lineTo(a + Math.cos(t) * q, b + Math.sin(t) * q);
  }
  x.fill();
};

/**
 * [name, picture on 64 by 64 with the head up, options].
 * wrap: a pattern, (around, back) => strength or a color. ink: the back end goes black.
 * fine: calmer edges. line: 0 leaves out the pale line at the waist. head: a bit of it on the head. belly: an hourglass underneath.
 */
export const MARKINGS = [
  [
    'Dots',
    (x, c) => {
      for (const [y, r] of [
        [14, 4],
        [30, 5.2],
        [47, 4],
      ])
        drawSpot(x, c, 32, y, r);
    },
  ],
  ['Plain', () => {}],
  [
    'Racing stripe',
    0,
    {
      line: 0,
      wrap: (a, l, X) => Math.abs(X) < 0.17 || (Math.abs(X) > 0.24 && Math.abs(X) < 0.3 && Math.abs(a) < 0.5),
      head: (X, Y) => Y > 1.6 && Math.abs(X) < 0.17,
    },
  ],
  ['Bee bands', 0, { line: 0, wrap: (a, l) => Math.abs(a) < 0.8 && l > 0.08 && (l * 4.4 + 0.45) % 1 < 0.48 }],
  [
    'Heart',
    (x, c) => {
      x.fillStyle = c;
      x.beginPath();
      for (let i = 0; i < 48; i++) {
        const a = (i / 24) * Math.PI,
          s = Math.sin(a);
        x.lineTo(
          32 + s * s * s * 19,
          33 - (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * 1.12,
        );
      }
      x.fill();
    },
  ],
  ['Star', (x, c) => drawStar(x, c, 32, 33, 21)],
  ['Lightning', (x, c) => drawShape(x, c, 40, 6, 17, 36, 30, 36, 23, 60, 48, 27, 34, 27, 46, 6)],
  [
    'Checkers',
    0,
    {
      line: 0,
      wrap: (a, l) =>
        Math.abs(a) < 0.84 &&
        l > 0.05 &&
        (l > 0.84 || (Math.floor(a * 6 + 50) + Math.floor(l * 6)) % 2 === 0),
    },
  ],
  [
    'Hourglass',
    (x) =>
      drawShape(x, '#e01410', 14, 8, 50, 8, 49, 16, 35, 32, 49, 48, 50, 56, 14, 56, 15, 48, 29, 32, 15, 16),
    { ink: 1, belly: 1 },
  ],

  [
    'Zebra',
    0,
    {
      line: 0,
      wrap: (a, l) => Math.abs(a) < 0.85 && l > 0.04 && (l * 4 + Math.abs(a) * 1.5) % 1 < 0.42,
      head: (X, Y, Z) => Y > 1.3 && ((Z > -0.95 && Z < -0.72) || (Z > -0.35 && Z < -0.12)),
    },
  ],
  [
    'Stitches',
    (x, c) => {
      drawLine(x, '#150d0e', 7, 33, 1, 30, 14, 33, 28, 31, 44, 33, 63);
      for (let i = 0; i < 5; i++) {
        const y = 8 + i * 12,
          s = i % 2 ? 1.5 : -1.5;
        drawLine(x, c, 3, 20, y + s, 44, y - s);
        drawSpot(x, c, 20, y + s, 2.4);
        drawSpot(x, c, 44, y - s, 2.4);
      }
    },
    { fine: 1 },
  ],
  [
    'Paw print',
    (x, c) => {
      x.fillStyle = c;
      x.beginPath();
      x.moveTo(32, 30);
      x.bezierCurveTo(42, 30, 51, 43, 47, 50);
      x.bezierCurveTo(43, 56, 37, 51, 32, 51);
      x.bezierCurveTo(27, 51, 21, 56, 17, 50);
      x.bezierCurveTo(13, 43, 22, 30, 32, 30);
      x.fill();
      for (const [a, b, t] of [
        [12, 30, -0.45],
        [24, 17, -0.15],
        [40, 17, 0.15],
        [52, 30, 0.45],
      ])
        drawSpot(x, c, a, b, 5.2, 7.4, t);
    },
  ],
  [
    'Spiral',
    (x, c) => {
      const p = [];
      for (let i = 0; i <= 90; i++) {
        const t = (i / 90) * Math.PI * 6,
          r = 1 + t * 1.38;
        p.push(32 + Math.cos(t) * r, 32 + Math.sin(t) * r);
      }
      drawLine(x, c, 4.6, ...p);
    },
    { fine: 1 },
  ],
  [
    'Plaid',
    0,
    {
      line: 0,
      thin: 1,
      wrap: (a, l) => {
        if (Math.abs(a) > 0.85 || l < 0.05) return 0;
        const u = (a * 4 + 20.25) % 1,
          v = (l * 4 + 0.2) % 1,
          p = u < 0.42,
          q = v < 0.42,
          t = Math.abs(u - 0.71) < 0.05 || Math.abs(v - 0.71) < 0.05;
        return p && q ? 1 : t ? 0.85 : p || q ? 0.42 : 0;
      },
    },
  ],
  [
    'Web',
    (x, c) => {
      const n = 8,
        R = [8, 16, 24, 33],
        at = (i, r) => [
          32 + Math.cos((i * Math.PI * 2) / n + 0.39) * r,
          32 + Math.sin((i * Math.PI * 2) / n + 0.39) * r,
        ];
      for (let i = 0; i < n; i++) drawLine(x, c, 2, 32, 32, ...at(i, 35));
      x.strokeStyle = c;
      x.lineWidth = 1.9;
      for (const r of R) {
        x.beginPath();
        x.moveTo(...at(0, r));
        for (let i = 0; i < n; i++) x.quadraticCurveTo(...at(i + 0.5, r * 0.74), ...at(i + 1, r));
        x.stroke();
      }
    },
    { fine: 1 },
  ],
  [
    'Flames',
    0,
    {
      line: 0,
      wrap: (a, l) => {
        const i = a * 4 + 40.5,
          t = Math.abs((i % 1) - 0.5) * 2,
          e = 0.28 + (1 - t) ** 1.4 * (Math.floor(i) % 2 ? 0.36 : 0.58);
        return Math.abs(a) > 0.88 || l > e ? 0 : l < e * 0.72 - 0.06 ? [255, 206, 58, 1] : [255, 92, 22, 1];
      },
    },
  ],
  [
    'Leopard',
    0,
    {
      line: 0,
      thin: 1,
      near: 0,
      wrap: (a, l, X, Y, Z, A) => {
        if (Math.abs(a) > 0.86 || l < 0.05) return 0;
        const r = Math.floor(l * 5),
          w = Math.max(4, Math.round(Math.sin(Math.min(1, l * 0.9 + 0.12) * Math.PI) * 9)),
          q = ((a + 1) / 2) * w + (r % 2) * 0.5,
          i = Math.floor(q),
          j = (n) => (((Math.sin((i % w) * 91.7 + r * 37.3 + n) * 4371.3) % 1) + 1) % 1,
          u = q - i - 0.5 + (j(1) - 0.5) * 0.2,
          v = l * 5 - r - 0.5 + (j(2) - 0.5) * 0.2,
          d = Math.hypot(u, v * 0.95),
          t = Math.atan2(v, u) + j(3) * 6.28;
        return d < 0.4 && d > 0.2 && Math.sin(t * 1.5) > -0.72
          ? A[0] + A[1] + A[2] < 230
            ? 0.9
            : [24, 17, 16, 1]
          : d <= 0.2
            ? A[0] + A[1] + A[2] < 230
              ? 0.35
              : 0.7
            : 0;
      },
    },
  ],
  [
    'Starry night',
    (x, c) => {
      x.fillStyle = c;
      x.beginPath();
      x.arc(31, 31, 17, -0.95, 2.45, true);
      x.quadraticCurveTo(15, 24, 40.9, 17.2);
      x.fill();
      for (const [a, b, r] of [
        [47, 28, 5.5],
        [12, 12, 4.6],
        [48, 50, 4.6],
        [10, 44, 4],
        [29, 56, 4.2],
        [51, 9, 3.8],
        [30, 3, 3.4],
        [61, 38, 3.4],
        [0, 27, 3.4],
      ])
        drawStar(x, c, a, b, r, 4, 0.36);
    },
    { fine: 1 },
  ],

  [
    'Wallpaper',
    0,
    {
      line: 0,
      thin: 1,
      wrap: (a, l) => {
        if (Math.abs(a) > 0.86 || l < 0.04) return 0;
        const q = a * 3.5 + 20.5,
          r = l * 3.4 + 0.1,
          i = Math.floor(q),
          w = r + (i % 2) * 0.5,
          v = w - Math.floor(w) - 0.5,
          u = q - i - 0.5,
          d = Math.hypot(u, v),
          t = Math.atan2(v, u);
        return (
          Math.abs(u) > 0.455 ||
          (d < 0.4 * Math.abs(Math.cos(t * 2.5 + 0.5)) ** 0.6 && d > 0.07) ||
          Math.abs(u) + Math.abs(Math.abs(v) - 0.5) < 0.1
        );
      },
    },
  ],
  [
    'Peacock',
    (x) => {
      const D = (a, b) => Math.hypot((a - 32) / 36, (b - 33) / 30);
      for (let j = 0; j < 24; j++)
        for (let i = 0; i < 26; i++) {
          const n = (Math.sin(i * 12.9 + j * 78.2) * 43758.5) % 1,
            b = 2 + j * 2.75,
            a = 32 + (i - 12.5) * 2.9 * (1 + (b - 33) ** 2 / 5200) + (j % 2) * 1.4 + n * 0.7,
            d = D(a, b);
          if (d > 1 + n * 0.06) continue;
          const u = Math.abs(i - 12.5 + (j % 2) * 0.5),
            c =
              d > 0.9
                ? ['#f2e6c4', '#d9c08c']
                : u < 1.6 || (u > 4.4 && u < 7)
                  ? ['#e23a1c', '#b3220f', '#f26a2e']
                  : u > 10
                    ? ['#2fd0a4', '#1c9c8c']
                    : ['#2470e0', '#1a4fb4', '#3f9cf0'];
          drawSpot(x, c[Math.floor(Math.abs(n) * c.length)], a, b, 1.75, 2.1);
        }
    },
    { line: 0 },
  ],
  [
    'House',
    (x, c) => {
      const d = '#1a1213',
        w = mixHex(c, '#6a3a30', 0.42);
      drawShape(x, c, 43, 4, 50, 6, 49, 22, 42, 16);
      drawShape(x, c, 15, 27, 31, 7, 49, 26, 51, 57, 36, 55, 13, 57);
      for (const [y, s] of [
        [33, 1],
        [39, -1],
        [45, 1],
        [51, -1],
      ])
        drawLine(x, w, 1.1, 15, y, 31, y + s, 50, y - s * 0.6);
      drawShape(x, w, 30, 2, 60, 28, 54, 31, 31, 9, 10, 32, 4, 29);
      drawShape(x, d, 20, 40, 29, 38, 31, 56, 20, 56);
      drawShape(x, d, 34, 33, 47, 34, 46, 46, 35, 45);
      drawShape(x, '#ffc12e', 35.5, 34.5, 39.6, 34.6, 39.4, 38.8, 35.8, 38.6);
      drawShape(x, '#f09a1c', 41.4, 34.8, 45.6, 35, 45.2, 39, 41.2, 39);
      drawShape(x, '#ffc12e', 36, 40.4, 39.4, 40.5, 39.3, 44, 36.2, 43.9);
      drawShape(x, d, 41.2, 40.6, 45, 40.8, 44.8, 44.4, 41.3, 44.2);
      drawSpot(x, d, 32, 20, 4.6);
      drawSpot(x, '#ffc12e', 32, 20, 3);
    },
    { fine: 1 },
  ],
  [
    'Skeleton',
    (x, c) => {
      drawLine(x, c, 5, 32, 4, 32, 60);
      for (const [y, w] of [
        [11, 17],
        [22, 21],
        [33, 20],
        [44, 15],
        [54, 9],
      ])
        for (const s of [-1, 1]) drawLine(x, c, 4, 32, y, 32 + s * w * 0.7, y + 1, 32 + s * w, y + 6);
    },
    { ink: 1 },
  ],
  [
    'Moth',
    (x, c) => {
      const d = mixHex(c, '#1a1010', 0.5),
        e = mixHex(c, '#1a1010', 0.22);
      for (const s of [-1, 1]) {
        x.save();
        x.translate(32, 0);
        x.scale(s, 1);
        x.fillStyle = e;
        x.beginPath();
        x.moveTo(1, 33);
        x.bezierCurveTo(14, 32, 23, 38, 21, 46);
        x.quadraticCurveTo(20, 50, 16, 50);
        x.quadraticCurveTo(14, 56, 9, 54);
        x.quadraticCurveTo(4, 55, 1, 46);
        x.fill();
        x.fillStyle = c;
        x.beginPath();
        x.moveTo(1, 20);
        x.bezierCurveTo(10, 12, 22, 8, 31, 11);
        x.quadraticCurveTo(31, 17, 28, 20);
        x.quadraticCurveTo(29, 25, 25, 28);
        x.quadraticCurveTo(24, 33, 19, 34);
        x.quadraticCurveTo(12, 37, 1, 33);
        x.fill();
        x.strokeStyle = d;
        x.lineWidth = 2;
        x.beginPath();
        x.moveTo(25, 12);
        x.quadraticCurveTo(19, 20, 20, 32);
        x.stroke();
        x.lineWidth = 1.5;
        x.beginPath();
        x.moveTo(13, 16);
        x.quadraticCurveTo(9, 24, 11, 33);
        x.moveTo(18, 43);
        x.quadraticCurveTo(12, 47, 5, 49);
        x.stroke();
        x.restore();
        drawLine(x, c, 1.7, 32 + s, 16, 32 + s * 4, 9, 32 + s * 10, 4);
        drawLine(x, c, 1.2, 32 + s * 5, 8, 32 + s * 9, 9);
      }
      drawSpot(x, d, 32, 32, 3.8, 15);
      for (const y of [27, 33, 39]) drawLine(x, c, 1.2, 29.5, y, 34.5, y);
      drawSpot(x, c, 32, 18, 4.2, 4);
    },
    { fine: 1 },
  ],

  [
    'Lace',
    0,
    {
      line: 0,
      near: 0,
      wrap: (a, l) => {
        const n = 8,
          q = ((a + 1) / 2) * n,
          i = Math.floor(q),
          u = q - i - 0.5,
          rim = 0.55 + (i === 5 ? 0.07 : 0) + 0.1 * Math.sqrt(Math.max(0, 1 - (u * 2) ** 2));
        if (l < 0.03 || l > rim || Math.abs(a) > 0.93) return 0;
        if (l > rim - 0.035) return 1;
        const v = (l - rim + 0.125) * 6.5,
          d = Math.hypot(u, v),
          t = Math.atan2(v, u);
        if (l > rim - 0.2) return d > 0.07 && d < 0.15 + 0.2 * Math.abs(Math.cos(t * 2.5)) ? 1 : 0;
        if (l > rim - 0.225) return 1;
        const m = l * 9;
        return nearLine(m + q * 1.5, 0.1) || nearLine(m - q * 1.5, 0.1) ? 0.85 : 0;
      },
    },
  ],
  [
    'Corset',
    (x, c) => {
      drawShape(x, '#120e11', 19, 1, 45, 1, 41, 34, 46, 63, 18, 63, 23, 34);
      for (const q of [-1, 1]) drawLine(x, c, 2.2, 32 + q * 16, 1, 32 + q * 12, 34, 32 + q * 16.5, 63);
      const y = (i) => 12 + i * 9.4,
        w = (i) => 10.5 - 2.8 * Math.sin((i / 5) * Math.PI);
      for (let i = 0; i < 5; i++) {
        if (i !== 3) drawLine(x, c, 2.2, 32 - w(i), y(i), 32 + w(i + 1), y(i + 1));
        drawLine(x, c, 2.2, 32 + w(i), y(i), 32 - w(i + 1), y(i + 1));
      }
      for (let i = 0; i < 6; i++) for (const q of [-1, 1]) drawSpot(x, '#b9bab6', 32 + q * w(i), y(i), 2.3);
      drawShape(x, c, 32, 9, 20, 1, 16, 10);
      drawShape(x, c, 32, 9, 45, 3, 47, 12);
      drawSpot(x, c, 32, 9, 3.6);
      drawLine(x, c, 2.4, 32, 9, 26, 20);
      drawLine(x, c, 2.4, 32, 9, 39, 18);
    },
    { fine: 1 },
  ],
  [
    'Dripping',
    0,
    {
      line: 0,
      near: 0,
      wrap: (a, l, X, Y, Z, A) => {
        const q = (a + 1) * 6.5,
          i = Math.floor(q),
          u = Math.abs(q - i - 0.5) * 2,
          j = (((Math.sin(i * 91.7) * 4371.3) % 1) + 1) % 1,
          e = 0.24 + j * 0.52,
          w = 0.62 - 0.2 * l;
        return l < 0.2 + 0.05 * Math.cos(q * 6.283) ||
          (u < w && l < e) ||
          Math.hypot(u * 0.75, (l - e) * 9) < 0.62
          ? A[0] + A[1] + A[2] < 230
            ? 1
            : [17, 13, 17, 1]
          : 0;
      },
    },
  ],
  [
    'Thorny rose',
    (x, c) => {
      const g = mixHex('#3c5a34', c, 0.12),
        d = mixHex(c, '#120e11', 0.55);
      drawLine(x, g, 3, 31, 30, 35, 42, 29, 52, 33, 63);
      for (const [a, b, e, f] of [
        [34, 37, 40, 33],
        [33, 46, 27, 42],
        [30, 52, 24, 54],
        [31, 57, 37, 54],
      ])
        drawShape(x, g, a - 1, b - 2, e, f, a + 1, b + 2);
      drawShape(x, g, 33, 46, 43, 41, 52, 45, 44, 51);
      drawShape(x, g, 30, 50, 20, 45, 12, 50, 20, 56);
      drawLine(x, '#1c2a1a', 1, 33, 47, 49, 45);
      drawLine(x, '#1c2a1a', 1, 30, 51, 15, 50);
      for (const [a, b, r, s, t] of [
        [21, 21, 9, 11, 0.5],
        [43, 20, 9, 11, -0.5],
        [25, 31, 10, 7, 0.5],
        [40, 31, 10, 7, -0.45],
        [32, 12, 11, 8, 0],
      ]) {
        drawSpot(x, d, a, b, r + 1.3, s + 1.3, t);
        drawSpot(x, c, a, b, r, s, t);
      }
      drawSpot(x, d, 32, 22, 11);
      drawSpot(x, c, 32, 21, 9.4);
      const p = [];
      for (let i = 0; i <= 26; i++) {
        const t = (i / 26) * Math.PI * 3.4,
          r = 1 + t * 0.72;
        p.push(32 + Math.cos(t) * r, 21 + Math.sin(t) * r * 0.9);
      }
      drawLine(x, d, 1.7, ...p);
      drawShape(x, c, 46, 52, 51, 49, 54, 53, 49, 57);
    },
    { fine: 1 },
  ],
  [
    'Cow spots',
    0,
    {
      line: 0,
      near: 0,
      wrap: (a, l, X, Y, Z, A) => {
        for (const [x, y, r, s, t] of [
          [-0.12, 0.2, 0.2, 0.13, 0.4],
          [0.36, 0.34, 0.19, 0.17, -0.3],
          [-0.5, 0.42, 0.22, 0.14, 0.9],
          [0.02, 0.56, 0.24, 0.12, 0.2],
          [0.62, 0.66, 0.18, 0.16, 0],
          [-0.34, 0.78, 0.2, 0.13, -0.5],
          [0.24, 0.88, 0.16, 0.1, 0.3],
          [-0.74, 0.16, 0.13, 0.12, 0],
          [0.7, 0.14, 0.12, 0.1, 0],
        ]) {
          const u = a - x,
            v = l - y,
            c = Math.cos(t),
            n = Math.sin(t),
            p = (u * c + v * n) / r,
            q = (v * c - u * n) / s,
            w = Math.atan2(q, p);
          if (p * p + q * q < (1 + 0.22 * Math.sin(w * 3 + x * 9) + 0.12 * Math.sin(w * 5 + y * 7)) ** 2)
            return A[0] + A[1] + A[2] < 230 ? 1 : [20, 17, 18, 1];
        }
        return 0;
      },
    },
  ],
];
