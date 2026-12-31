// Two old tins on straps, with flames that flicker.
import {
  PI,
  abs,
  belt,
  cos,
  drawDot,
  fixed,
  moving,
  painted,
  piece,
  place,
  plain,
  sin,
} from '../../lib/wearing.js';
import { pick, random } from '../../lib/core.js';
import { lathe, ring, roundBox, slab, surface } from '../../lib/shapes.js';

export const name = 'Jetpack';

export const slot = 'back';

export const build = piece(55, (g) => {
  const gl = plain('#4f7a4c', { s: 1.5, r: 0.6, g: 0.05 }),
    tp = painted(
      'duct',
      (x, n) => {
        x.fillStyle = '#7c7f80';
        x.fillRect(0, 0, n, n);
        for (let i = 0; i < 9; i++) {
          x.fillStyle = pick(['#94979655', '#5c5f6277', '#a5a7a455']);
          x.fillRect(0, random(0, n) | 0, n, random(1, 4));
        }
      },
      { s: 0.5 },
    ),
    lb = painted(
      'soda',
      (x, n) => {
        x.fillStyle = '#a8342e';
        x.fillRect(0, 0, n, n);
        x.fillStyle = '#cdbf9c';
        x.fillRect(0, 20, n, 24);
        x.fillStyle = '#8a6a4a55';
        x.fillRect(12, 44, 30, 20);
      },
      { n: 64 },
    ),
    cb = painted(
      'cereal',
      (x, n) => {
        x.fillStyle = '#a8895a';
        x.fillRect(0, 0, n, n);
        x.fillStyle = '#c78a2e';
        x.fillRect(0, 0, n, 40);
        drawDot(x, 30, 22, 12, '#6a2f5c');
        drawDot(x, 30, 22, 6, '#c78a2e');
        x.fillStyle = '#8a6c40';
        for (let i = 0; i < 8; i++) x.fillRect(0, 44 + i * 3, n, 1);
      },
      {},
    );
  for (const z of [1.0, 1.8]) belt(g, z, 0.17, tp, 0.08);
  const q = fixed(g, [0, 2.66, 1.42], [-0.85, 0, 0.05]),
    F = [];
  place(q, roundBox(0.5, 0.9, 0.3, 0.05), cb, [0, -0.02, -0.12]);
  for (const s of [-1, 1]) {
    const r = fixed(q, [s * 0.44, s * 0.05, 0], [0, 0, s * -0.05]);
    place(
      r,
      lathe(
        [
          [0.001, 0.82],
          [0.2, 0.8],
          [0.33, 0.74],
          [0.385, 0.6],
          [0.36, 0.5],
          [0.38, 0.4],
          [0.38, -0.32],
          [0.34, -0.42],
          [0.38, -0.5],
          [0.3, -0.72],
          [0.16, -0.92],
          [0.13, -1.02],
        ],
        16,
      ),
      gl,
    );
    place(
      r,
      lathe(
        [
          [0.392, -0.22],
          [0.396, 0.02],
          [0.392, 0.28],
        ],
        16,
      ),
      lb,
    );
    place(
      r,
      lathe(
        [
          [0.145, -0.96],
          [0.155, -1.02],
          [0.155, -1.14],
          [0.1, -1.15],
        ],
        12,
      ),
      plain('#b08a2c'),
    );
    for (const a of [0.5, 2.6])
      place(
        r,
        slab(
          [
            [0.3, -0.36],
            [0.66, -0.78],
            [0.62, -1.02],
            [0.27, -0.74],
          ],
          0.035,
          { b: 0 },
        ),
        cb,
        [0, 0, 0],
        [0, s > 0 ? a : PI - a, 0],
      );
    const f = moving(r, [0, -1.12, 0]);
    place(
      f,
      lathe(
        [
          [0.12, 0],
          [0.2, -0.16],
          [0.13, -0.42],
          [0.04, -0.7],
          [0, -0.78],
        ],
        9,
      ),
      plain('#d8742a', { g: 1.3, r: 0, clean: 1 }),
    );
    place(
      f,
      lathe(
        [
          [0.08, 0.0],
          [0.11, -0.12],
          [0.05, -0.36],
          [0, -0.44],
        ],
        8,
      ),
      plain('#f6dc98', { g: 1.5, r: 0, clean: 1 }),
    );
    F.push(f);
  }

  for (const [y, o] of [
    [0.42, 0],
    [-0.4, 0.03],
  ])
    place(
      q,
      ring(40, 1, (u, v) => {
        const a = u * PI * 2,
          c = cos(a),
          n = sin(a);
        return [
          Math.sign(n) * (0.44 + 0.42 * abs(n) ** 0.7) * (abs(n) < 0.02 ? 0 : 1),
          y + (v - 0.5) * 0.2 + n * 0.03,
          c * (0.42 + o),
        ];
      }),
      tp,
    );
  place(
    q,
    surface(4, 2, (u, v) => [0.5 + u * 0.34, 0.5 - v * 0.17 + u * 0.12, 0.42 + u * u * 0.2]),
    tp,
  );
  g.animate = (t) =>
    F.forEach((f, i) => {
      const cough = (t * 0.001 + i * 1.3) % 5 < 0.35 ? 0.25 : 1;
      f.scale.set(1, (0.72 + 0.28 * sin(t * 0.031 + i * 2) + 0.12 * sin(t * 0.053)) * cough, 1);
    });
});
