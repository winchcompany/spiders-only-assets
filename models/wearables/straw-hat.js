// A woven straw hat with a red band. Loose straws stick out of the brim.
import {
  PI,
  RX,
  RZ,
  brim,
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
import { pick, random } from '../../lib/core.js';
import { hose, petal } from '../../lib/shapes.js';

export const name = 'Straw hat';

export const slot = 'hat';

export const build = piece(20, (g) => {
  const weave = painted('straw', (x, n) => {
      x.fillStyle = '#b98f3e';
      x.fillRect(0, 0, n, n);
      for (let j = 0; j < 16; j++)
        for (let i = 0; i < 8; i++) {
          x.fillStyle = pick(['#e0bd68', '#d2aa52', '#ecd084', '#c79c46']);
          x.fillRect(i * 8 + (j % 2) * 4, j * 4, 7, 3);
          x.fillStyle = '#8a642833';
          x.fillRect(i * 8 + (j % 2) * 4, j * 4 + 2, 7, 1);
        }
    }),
    o = { lean: 0.17, roll: 0.05 };
  putOn(
    g,
    hatWall(
      [
        [1, 0.1],
        [0.98, 0.4],
        [0.9, 0.72],
        [0.66, 0.9],
        [0.3, 0.95],
        [0.001, 0.95],
      ],
      o,
    ),
    weave,
  );
  const up = (a, v) => v * (0.1 * sin(a * 2 + 0.6) + 0.05 * sin(a * 5)) - 0.1 * v * v;
  putOn(g, brim(1.8, up, { ...o, n: 40, m: 7 }), weave);
  for (let i = 0; i < 34; i++) {
    const a = (i / 34) * PI * 2 + random(-0.06, 0.06),
      l = random(0.1, 0.3),
      P = (w) =>
        tilt(
          [sin(a + (w - 1.75) * 0.3) * RX * w, 0.16 + up(a, 1) - 0.02, -cos(a + (w - 1.75) * 0.3) * RZ * w],
          0.12,
          0.05,
        );
    place(
      g,
      hose(
        [
          [...P(1.72), 0.035],
          [...P(1.8 + l), 0.022],
        ],
        2,
        4,
      ),
      plain('#d8b25a'),
    );
  }
  putOn(
    g,
    hatWall(
      [
        [1.03, 0.16],
        [1.02, 0.28],
        [1, 0.4],
      ],
      { ...o, free: 1 },
    ),
    plain('#a83328'),
  );
  const c = tilt([0.78, 0.36, -0.36], 0.12, 0.05);
  place(g, petal(0.75, 0.17, 0.06, 0.2), plain('#3a3440'), c, [0.35, -1.1, -0.35]);
  place(g, petal(0.6, 0.15, 0.06, 0.2), plain('#574d5e'), c, [0.2, -1.1, -0.75]);
  for (const [x, y, z, a] of [
    [-0.5, 0.9, -0.1, 0.5],
    [-0.3, 0.96, 0.2, -0.4],
    [0.2, 0.98, -0.1, 0.9],
  ])
    place(
      g,
      hose(
        [
          [x, y - 0.1, z, 0.03],
          [x + sin(a) * 0.12, y + 0.3, z + cos(a) * 0.1, 0.02],
        ],
        2,
        4,
      ),
      plain('#e0bd68'),
    );
});
