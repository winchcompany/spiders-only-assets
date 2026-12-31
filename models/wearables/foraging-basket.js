// A wicker basket full of mushrooms.
import {
  CREAM,
  LEATHER,
  PI,
  belt,
  cos,
  fixed,
  moving,
  painted,
  piece,
  place,
  plain,
  sin,
} from '../../lib/wearing.js';
import { ball, hose, lathe, petal, ring } from '../../lib/shapes.js';
import { mix, pick, random } from '../../lib/core.js';

export const name = 'Foraging basket';

export const slot = 'back';

export const build = piece(65, (g) => {
  belt(g, 1.2, 0.1, LEATHER);
  belt(g, 1.72, 0.1, LEATHER);
  const wv = painted(
      'weave',
      (x, n) => {
        x.fillStyle = '#4a3018';
        x.fillRect(0, 0, n, n);
        for (let j = 0; j < 8; j++)
          for (let i = 0; i < 8; i++) {
            x.fillStyle = (i + j) % 2 ? '#8f6a38' : '#76532a';
            x.fillRect(i * 8 + (j % 2) * 2, j * 8 + 1, 7, 6);
          }
      },
      {},
    ),
    q = fixed(g, [0, 2.2, 1.46], [0.05, 0.12, 0]);
  place(
    q,
    ring(28, 6, (u, v) => {
      const a = u * PI * 2,
        k = mix(0.62, 0.82, v ** 0.7) * (1 + 0.02 * sin(a * 14 + v * 20));
      return [sin(a) * k, v * 0.62 - 0.06, cos(a) * k * 0.86];
    }),
    wv,
  );
  place(
    q,
    hose(
      Array.from({ length: 25 }, (_, i) => {
        const a = (i / 24) * PI * 2;
        return [sin(a) * 0.83, 0.57 + 0.025 * sin(a * 12), cos(a) * 0.72, 0.06];
      }),
      40,
      6,
    ),
    wv,
  );
  place(
    q,
    hose(
      [
        [-0.8, 0.5, 0, 0.045],
        [-0.66, 1.1, 0.02, 0.045],
        [0, 1.42, 0.05, 0.05],
        [0.66, 1.1, 0.02, 0.045],
        [0.8, 0.5, 0, 0.045],
      ],
      18,
      6,
    ),
    wv,
  );
  place(
    q,
    ball(0.74, 0.24, 0.62, 14),
    painted('mossb', (x, n) => {
      for (let i = 0; i < 260; i++) {
        x.fillStyle = pick(['#4a5c2a', '#5f7234', '#38461f', '#75803e']);
        x.fillRect(random(0, n) | 0, random(0, n) | 0, 4, 5);
      }
    }),
    [0, 0.48, 0],
  );
  const cap = (x, z, k, c, r) => {
    const m = fixed(q, [x, 0.56, z], r, k);
    place(
      m,
      lathe(
        [
          [0.09, 0],
          [0.075, 0.16],
          [0.08, 0.3],
          [0, 0.31],
        ],
        9,
      ),
      CREAM,
    );
    place(
      m,
      lathe(
        [
          [0.01, 0.27],
          [0.2, 0.25],
          [0.27, 0.27],
          [0.22, 0.4],
          [0.1, 0.47],
          [0, 0.48],
        ],
        12,
      ),
      c,
    );
  };
  const br = plain('#7a4c2a'),
    ch = plain('#c08a34');
  cap(-0.3, -0.2, 1.25, br, [-0.25, 0, 0.25]);
  cap(0.1, -0.3, 0.95, ch, [-0.3, 0, -0.1]);
  cap(0.36, 0.02, 1.15, br, [0, 0, -0.35]);
  cap(-0.12, 0.2, 1.05, ch, [0.3, 0, 0.1]);
  cap(-0.45, 0.12, 0.8, ch, [0.1, 0, 0.5]);
  for (let i = 0; i < 5; i++)
    place(
      q,
      petal(0.5, 0.16, 0.05, 0.5),
      plain(i % 2 ? '#53682f' : '#6d7a38'),
      [sin(i * 1.3) * 0.5, 0.5, cos(i * 1.3) * 0.4],
      [-0.5, i * 1.3 + PI, 0],
    );
  const sn = moving(q, [0.5, 0.74, -0.42]);
  place(
    sn,
    hose(
      [
        [0.1, 0, 0.12, 0.03],
        [0, 0.0, 0, 0.055],
        [-0.06, 0.03, -0.16, 0.045],
      ],
      6,
      6,
    ),
    plain('#a08a62'),
  );
  place(sn, ball(0.11, 0.12, 0.1, 9), plain('#8a5a34', { s: 0.4 }), [0.02, 0.12, 0.03]);
  for (const s of [-1, 1])
    place(
      sn,
      hose(
        [
          [-0.06 + s * 0.02, 0.05, -0.18, 0.012],
          [-0.08 + s * 0.04, 0.16, -0.22, 0.009],
        ],
        3,
        4,
      ),
      plain('#a08a62'),
    );
  g.animate = (t) => {
    sn.rotation.y = 0.4 + sin(t * 0.0005) * 0.5;
  };
});
