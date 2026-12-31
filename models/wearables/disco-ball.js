// A mirror ball that floats above the head and throws dots of light on it.
import * as T from 'three';
import { STEEL, cos, headTop, moving, painted, piece, place, plain, sin } from '../../lib/wearing.js';
import { clamp, pick, vec } from '../../lib/core.js';
import { disc, donut, facet, hose } from '../../lib/shapes.js';

export const name = 'Disco ball';

export const slot = 'hat';

export const build = piece(13, (g) => {
  const b = moving(g, [0, 1.32, 0.1], [0, 0, 0.1]),
    m = painted(
      'disco',
      (x, n) => {
        x.fillStyle = '#1a1c22';
        x.fillRect(0, 0, n, n);
        for (let i = 0; i < 16; i++)
          for (let j = 0; j < 12; j++) {
            if ((i * 7 + j * 5) % 61 === 3) continue;
            x.fillStyle = pick([
              '#8d959c',
              '#5b646e',
              '#bcc3c6',
              '#3d444e',
              '#757e86',
              '#4a525c',
              '#75649a',
              '#4b8290',
              '#a0657f',
              '#a3abae',
            ]);
            x.fillRect(i * 8, j * 10.67, 7, 9.4);
          }
      },
      { n: 128, g: 0.14, s: 1.6, r: 0.25, clean: 1 },
    );
  place(b, facet(new T.SphereGeometry(0.62, 16, 12)), m);
  place(b, disc(0.13, 0.13, 8), STEEL, [0, 0.64, 0]);
  place(b, donut(0.075, 0.026, 10, 5), STEEL, [0, 0.76, 0]);
  place(
    b,
    hose(
      [
        [0, 0.8, 0, 0.014],
        [0.03, 0.98, 0.02, 0.012],
        [-0.04, 1.12, 0.06, 0.009],
      ],
      6,
      4,
    ),
    plain('#a9a89c'),
  );
  const S = Array.from({ length: 9 }, (_, i) => {
      const q = moving(g);
      place(
        q,
        disc(0.075 + (i % 3) * 0.02, 0.012, 6),
        plain(['#d8c48c', '#8f78c8', '#5fa8b4', '#c8788c'][i % 4], { g: 0.55, r: 0, flat: 1, clean: 1 }),
      );
      return q;
    }),
    up = vec(0, 1, 0),
    nn = vec();
  g.animate = (t) => {
    b.rotation.y = t * 0.0007;
    b.position.y = 1.32 + sin(t * 0.0014) * 0.05;
    S.forEach((q, i) => {
      const a = i * 2.4 + t * 0.00035,
        d = 0.25 + 0.075 * i,
        x = sin(a) * d * 1.1,
        z = -cos(a) * d * 0.75 + 0.1,
        y = headTop(x, z),
        e = 0.05;
      q.visible = y > -1;
      if (!q.visible) return;
      nn.set(
        clamp((headTop(x - e, z) - headTop(x + e, z)) / (2 * e), -2, 2),
        1,
        clamp((headTop(x, z - e) - headTop(x, z + e)) / (2 * e), -2, 2),
      ).normalize();
      q.quaternion.setFromUnitVectors(up, nn);
      q.position.set(x, y, z).addScaledVector(nn, 0.035);
    });
  };
});
