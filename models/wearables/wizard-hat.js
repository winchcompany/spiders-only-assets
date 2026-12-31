// A crooked wizard hat, faded, with stars sewn on.
import {
  GOLD,
  PI,
  brim,
  cos,
  drawDot,
  drawStar,
  painted,
  piece,
  place,
  plain,
  putOn,
  restOnHead,
  sin,
} from '../../lib/wearing.js';
import { mix, random } from '../../lib/core.js';
import { donut, ring } from '../../lib/shapes.js';

export const name = 'Wizard hat';

export const slot = 'hat';

export const build = piece(9, (g) => {
  const sky = painted(
      'wiz',
      (x, n) => {
        const q = x.createLinearGradient(0, 0, 0, n);
        q.addColorStop(0, '#5a3f9c');
        q.addColorStop(1, '#2b2560');
        x.fillStyle = q;
        x.fillRect(0, 0, n, n);
        for (const [a, b, r] of [
          [14, 92, 8],
          [50, 70, 6],
          [84, 96, 8],
          [112, 66, 7],
          [30, 44, 6],
          [74, 38, 7],
          [106, 24, 6],
          [12, 14, 6],
          [52, 14, 6],
        ])
          drawStar(x, a, b, r, '#f2d264');
        drawDot(x, 64, 108, 9, '#f2d264');
        drawDot(x, 69, 105, 8, '#322a68');
        drawDot(x, 28, 68, 0, '#0000');
        for (let i = 0; i < 40; i++) {
          x.fillStyle = '#cbb8ff';
          x.fillRect(random(0, n) | 0, random(0, n) | 0, 1, 1);
        }
      },
      { n: 128 },
    ),
    f = (p, a, v) => {
      const b = v,
        r = mix(1, 0.05, b ** 0.8) + 0.045 * sin(b * 19) * (1 - b) * (b > 0.12 ? 1 : 0),
        y = 0.14 + 1.95 * sin(b * PI * 0.58);
      return [sin(a) * 0.82 * r + 0.62 * b ** 3.2, y - 0.32 * b ** 5, -cos(a) * 0.72 * r + 0.42 * b * b];
    };
  putOn(
    g,
    ring(24, 20, (u, v) => {
      const p = f(0, u * PI * 2, v);
      if (!v) p[1] = restOnHead(p);
      return p;
    }),
    sky,
  );
  putOn(
    g,
    brim(
      (a) => 1.86 - 0.28 * cos(a) + 0.08 * sin(a * 3 + 1),
      (a, v) => v * (0.1 * sin(a * 3) + 0.06 * sin(a * 5 + 1)) - 0.12 * v * v,
      { y: 0.17, n: 44, m: 7 },
    ),
    plain('#3a2f78'),
  );
  putOn(
    g,
    ring(24, 3, (u, v) => {
      const p = f(0, u * PI * 2, 0.02 + v * 0.105),
        k = 1.05;
      return [p[0] * k, p[1], p[2] * k];
    }),
    plain('#c9942c', { s: 0.5, g: 0.15 }),
  );
  place(g, donut(0.15, 0.045, 4, 6), GOLD, [0, 0.32, -0.8], [0, 0, PI / 4], [1.1, 1.1, 1]);
});
