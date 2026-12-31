// A dirty traffic cone.
import { banded, hatWall, painted, piece, place, plain, putOn, tilt } from '../../lib/wearing.js';
import { pick, random } from '../../lib/core.js';
import { roundBox } from '../../lib/shapes.js';

export const name = 'Traffic cone';

export const slot = 'hat';

export const build = piece(4, (g) => {
  const o = { rx: 0.66, rz: 0.66, lean: 0.08, roll: 0.1 },
    or = banded('cone', [
      ['#d9561a', 0.3],
      ['#eee8da', 0.47],
      ['#d9561a', 0.63],
      ['#eee8da', 0.78],
      ['#d9561a', 1],
    ]);
  putOn(
    g,
    hatWall(
      [
        [1, 0.16],
        [0.84, 0.52],
        [0.68, 0.86],
        [0.5, 1.2],
        [0.3, 1.62],
        [0.2, 1.66],
        [0.16, 1.5],
      ],
      o,
    ),
    painted('cone', (x, n) => {
      or.f(x, n);
      for (let i = 0; i < 16; i++) {
        x.fillStyle = pick(['#3a1c0c66', '#1a141066']);
        x.fillRect(random(0, n), random(20, n), random(2, 7), random(1, 3));
      }
    }),
  );
  place(g, roundBox(1.72, 0.17, 1.56, 0.08), plain('#c44d17'), tilt([0, 0.2, 0], 0.08, 0.1), [0.08, 0, 0.1]);
  for (const [a, b] of [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ])
    place(g, roundBox(0.3, 0.1, 0.3, 0.05), plain('#a83f12'), tilt([a * 0.68, 0.1, b * 0.6], 0.08, 0.1));
});
