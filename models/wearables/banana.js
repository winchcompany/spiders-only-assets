// A half-peeled banana. The peels hang down along the head.
import {
  abs,
  cos,
  fixed,
  headTop,
  max,
  moving,
  painted,
  piece,
  place,
  plain,
  sin,
} from '../../lib/wearing.js';
import { pick, random, smoothstep } from '../../lib/core.js';
import { ball, hose, surface } from '../../lib/shapes.js';

export const name = 'Banana';

export const slot = 'hat';

export const build = piece(19, (g) => {
  const ye = painted('peel', (x, n) => {
      const q = x.createLinearGradient(0, 0, 0, n);
      q.addColorStop(0, '#c99a24');
      q.addColorStop(0.2, '#efc630');
      q.addColorStop(1, '#e0b02a');
      x.fillStyle = q;
      x.fillRect(0, 0, n, n);
      for (let i = 0; i < 16; i++) {
        x.fillStyle = pick(['#7a4d1688', '#5b371099', '#a8742088']);
        x.fillRect(random(0, n) | 0, random(0, n) | 0, random(1, 3), random(2, 8));
      }
    }),
    flesh = painted(
      'flesh',
      (x, n) => {
        x.fillStyle = '#f6ebc4';
        x.fillRect(0, 0, n, n);
        x.fillStyle = '#d9c58b66';
        for (let i = 0; i < 6; i++) x.fillRect(i * 11 + 3, 0, 2, n);
      },
      { clean: 1 },
    ),
    q = fixed(g, [0, 0, 0], [0.1, 0, -0.1]);
  place(
    q,
    hose(
      [
        [0, 0.02, 0.05, 0.42],
        [0, 0.42, 0.06, 0.43],
        [0, 0.78, 0.03, 0.4],
      ],
      8,
      6,
    ),
    ye,
  );
  place(
    q,
    hose(
      [
        [0, 0.6, 0.04, 0.34],
        [0.02, 1.05, 0, 0.345],
        [0.08, 1.45, -0.06, 0.29],
        [0.15, 1.76, -0.13, 0.16],
        [0.17, 1.86, -0.15, 0.03],
      ],
      12,
      8,
    ),
    flesh,
  );
  place(q, ball(0.05, 0.03, 0.05, 6), plain('#6b4a22'), [0.17, 1.87, -0.15]);

  const ip = painted('inpeel', (x, n) => {
    x.fillStyle = '#b8923a';
    x.fillRect(0, 0, n, n);
    x.fillStyle = '#cdbb84';
    x.fillRect(9, 0, n - 18, n);
    x.fillStyle = '#a8935e66';
    for (const c of [18, 30, 43]) x.fillRect(c, 0, 3, n);
  });
  const F = [
    [0.62, 1.0],
    [2.2, 0.86],
    [3.75, 1.02],
    [5.45, 0.92],
  ].map(([a, L]) => {
    const f = moving(g, [0, 0.62, 0.04]),
      S = (k) =>
        surface(4, 12, (u, v) => {
          const s = (u - 0.5) * 2,
            w = 0.33 * (1 - v ** 2.6) + 0.035,
            d = 0.36 + 0.72 * L * (1 - (1 - v) ** 1.5),
            x = sin(a) * d + cos(a) * s * w,
            z = -cos(a) * d + sin(a) * s * w,
            h = headTop(x, z + 0.04),
            y = 0.7 + 0.3 * sin(v * 2.6) - 1.05 * v * v;
          return [
            x,
            max(y, (h > -1 ? h : -0.45) + 0.085 + 0.16 * smoothstep(0.8, 1, v)) -
              0.62 -
              (1 - k) * 0.04 -
              abs(s) * 0.03 * (1 - v),
            z,
          ];
        });
    place(f, S(0), ye);
    place(f, S(1), ip);
    return f;
  });

  g.animate = (t) =>
    F.forEach((f, i) => {
      const k = (1 + sin(t * 0.0018 + i * 1.4)) * 0.5;
      f.position.y = 0.62 + k * 0.03;
      f.scale.y = 1 - k * 0.03;
    });
});
