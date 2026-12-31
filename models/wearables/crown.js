// A gold crown with a velvet cap, a fur edge and glass stones.
import {
  GOLD,
  PI,
  RX,
  RZ,
  abs,
  cos,
  hatWall,
  painted,
  piece,
  place,
  plain,
  putOn,
  sin,
  tilt,
} from '../../lib/wearing.js';
import { ball, hose } from '../../lib/shapes.js';

export const name = 'Crown';

export const slot = 'hat';

export const build = piece(10, (g) => {
  const o = { roll: -0.09, lean: 0.06 },
    N = 8,
    ti = (a) => 1 - abs((((a / (PI * 2)) * N + 0.5) % 1) * 2 - 1),
    au = plain('#cf9322', { s: 0.9, g: 0.14 }),
    at = (a, w, y) => tilt([sin(a) * RX * w, y, -cos(a) * RZ * w], 0.06, -0.09);
  putOn(
    g,
    hatWall(
      [
        [1.02, 0.02],
        [1.13, 0.1],
        [1.15, 0.2],
        [1.08, 0.3],
        [0.98, 0.31],
      ],
      { ...o },
    ),
    painted('ermine', (x, n) => {
      x.fillStyle = '#efe9dc';
      x.fillRect(0, 0, n, n);
      x.fillStyle = '#1c181c';
      for (let i = 0; i < 8; i++) {
        x.fillRect(i * 8 + 3, 18 + (i % 2) * 18, 2, 8);
      }
    }),
  );
  putOn(
    g,
    hatWall(
      [
        [1, 0.26],
        [1.01, 0.44],
        [1.03, 0.56],
        [1.1, 0.8],
        [1.2, 1.05],
      ],
      {
        ...o,
        free: 1,
        n: 64,
        f: (p, a, v, i) => {
          if (i > 2) {
            const k = ti(a) ** 1.25,
              b = (i - 2) / 2;
            p[1] = 0.58 + b * 0.62 * k;
            const w = 1.03 + 0.17 * b * k;
            p[0] = sin(a) * RX * w;
            p[2] = -cos(a) * RZ * w;
          }
          return p;
        },
      },
    ),
    au,
  );
  for (const y of [0.34, 0.56])
    place(
      g,
      hose(
        Array.from({ length: 25 }, (_, i) => [...at((i / 24) * PI * 2, 1.035, y), 0.04]),
        36,
        6,
      ),
      GOLD,
    );
  putOn(
    g,
    hatWall(
      [
        [0.92, 0.4],
        [0.96, 0.62],
        [0.8, 0.84],
        [0.4, 0.92],
        [0.001, 0.9],
      ],
      { ...o, free: 1 },
    ),
    plain('#8a1f33', { r: 0.5 }),
  );
  for (let i = 0; i < N; i++) {
    const a = (i / N) * PI * 2;
    place(
      g,
      ball(0.085, 0.085, 0.085, 8),
      i % 2 ? plain('#f3efe4', { s: 1, g: 0.3 }) : GOLD,
      at(a, 1.2, 1.24),
    );
    const c = i % 2 ? '#2f6fd0' : '#d32344';
    place(g, ball(0.12, 0.1, 0.07, 8), plain(c, { s: 1, g: 0.55 }), at(a, 1.05, 0.45), [0, -a, 0]);
    place(g, ball(0.045, 0.045, 0.045, 6), plain('#f3efe4', { s: 1, g: 0.3 }), at(a + PI / N, 1.06, 0.45));
  }
});
