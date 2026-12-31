// A cap in three colors with a propeller that spins.
import {
  PI,
  STEEL,
  cos,
  hatWall,
  min,
  moving,
  painted,
  piece,
  place,
  plain,
  putOn,
  sin,
} from '../../lib/wearing.js';
import { ball, disc, surface } from '../../lib/shapes.js';

export const name = 'Propeller cap';

export const slot = 'hat';

export const build = piece(25, (g) => {
  const C = ['#c22f3c', '#e9c63c', '#3a72ba', '#e9c63c'],
    o = { rx: 0.98, rz: 0.84, lean: 0.05 };
  putOn(
    g,
    hatWall(
      [
        [1, 0.02],
        [1, 0.16],
        [0.95, 0.42],
        [0.78, 0.68],
        [0.48, 0.86],
        [0.2, 0.93],
        [0.001, 0.94],
      ],
      { ...o, n: 32 },
    ),
    painted('panel', (x, n) => {
      for (let i = 0; i < 8; i++) {
        x.fillStyle = C[i % 4];
        x.fillRect(i * 8, 0, 8, n);
        x.fillStyle = '#0004';
        x.fillRect(i * 8, 0, 1, n);
      }
    }),
  );
  place(
    g,
    surface(12, 5, (u, v) => {
      const a = (u - 0.5) * 2.3,
        w = 1 + v * 0.62 * cos(a * 0.9) ** 0.7;
      return [sin(a) * 0.98 * w, 0.15 + 0.1 * cos(a) * v - 0.12 * v * v, -cos(a) * 0.84 * w];
    }),
    plain('#3a72ba'),
  );
  place(
    g,
    surface(12, 5, (u, v) => {
      const a = (u - 0.5) * 2.3,
        w = 1 + v * 0.6 * cos(a * 0.9) ** 0.7;
      return [sin(a) * 0.98 * w, 0.09 + 0.1 * cos(a) * v - 0.12 * v * v, -cos(a) * 0.84 * w];
    }),
    plain('#2b558c'),
  );
  place(g, ball(0.13, 0.08, 0.13, 10), plain('#e9c63c'), [0, 0.96, 0.05]);
  place(g, disc(0.045, 0.34, 8), STEEL, [0, 1.12, 0.06]);
  const p = moving(g, [0, 1.28, 0.07]);
  place(p, ball(0.1, 0.09, 0.1, 8), plain('#c22f3c', { s: 0.6 }));
  for (const s of [-1, 1])
    place(
      p,
      surface(8, 3, (u, v) => {
        const w = 0.2 * sin(PI * min(1, u * 0.8 + 0.2)) ** 0.6,
          k = (v - 0.5) * 2;
        return [s * (0.06 + u * 0.86), k * w * 0.55 * s, k * w];
      }),
      plain(s < 0 ? '#e9c63c' : '#3a72ba', { s: 0.4 }),
    );
  g.animate = (t) => (p.rotation.y = t * 0.009);
});
