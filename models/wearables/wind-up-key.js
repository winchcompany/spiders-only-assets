// A brass key that turns.
import { BRASS, GOLD, PI, cos, fixed, min, moving, piece, place, sin } from '../../lib/wearing.js';
import { ball, disc, donut, lathe, roundBox } from '../../lib/shapes.js';

export const name = 'Wind-up key';

export const slot = 'back';

export const build = piece(53, (g) => {
  const q = fixed(g, [0, 2.16, 1.5], [0.28, 0, 0]);
  place(
    q,
    lathe(
      [
        [0.42, -0.2],
        [0.4, 0.06],
        [0.34, 0.12],
        [0.16, 0.14],
        [0.16, 0.22],
        [0.001, 0.22],
      ],
      18,
    ),
    BRASS,
  );
  for (let i = 0; i < 4; i++) {
    const a = (i * PI) / 2 + PI / 4;
    place(q, ball(0.05, 0.035, 0.05, 6), GOLD, [sin(a) * 0.3, 0.13, cos(a) * 0.3]);
  }
  const k = moving(q);
  place(k, disc(0.1, 0.72, 10), BRASS, [0, 0.5, 0]);
  place(
    k,
    lathe(
      [
        [0.1, 0.72],
        [0.17, 0.77],
        [0.17, 0.85],
        [0.1, 0.9],
      ],
      12,
    ),
    GOLD,
  );
  for (const s of [-1, 1]) {
    place(k, donut(0.36, 0.12, 20, 8), GOLD, [s * 0.42, 1.22, 0], [0, 0, 0], [1, 1, 0.8]);
    place(k, ball(0.09, 0.09, 0.07, 8), GOLD, [s * 0.42, 1.62, 0]);
  }
  place(k, roundBox(0.26, 0.42, 0.16, 0.07), GOLD, [0, 1.12, 0]);

  g.animate = (t) => {
    const c = t * 0.0022,
      n = Math.floor(c),
      f = min(1, (c - n) * 3.2);
    k.rotation.y = ((n + f * f * (3 - 2 * f)) * PI) / 6;
  };
});
