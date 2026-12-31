// Two layers of cake on a checked cloth, with candles that burn.
import {
  CREAM,
  PI,
  abs,
  banded,
  cos,
  fixed,
  moving,
  onAbdomen,
  painted,
  piece,
  place,
  plain,
  sin,
} from '../../lib/wearing.js';
import { ball, disc, lathe, ring, surface } from '../../lib/shapes.js';
import { pick, random } from '../../lib/core.js';

export const name = 'Birthday cake';

export const slot = 'back';

export const build = piece(56, (g) => {
  const cz = 1.42,
    cloth = painted('gingham', (x, n) => {
      x.fillStyle = '#efe8d8';
      x.fillRect(0, 0, n, n);
      x.fillStyle = '#c23a4a88';
      for (let i = 0; i < 8; i += 2) {
        x.fillRect(i * 8, 0, 8, n);
        x.fillRect(0, i * 8, n, 8);
      }
    });
  place(
    g,
    surface(24, 24, (u, v) => {
      const x = (u - 0.5) * 2.3,
        z = (v - 0.5) * 2.3,
        r = Math.hypot(x, z),
        a = Math.atan2(x, z);
      return onAbdomen(r * 0.94, a, 0.06 + 0.05 * r * sin(a * 8) ** 2);
    }),
    cloth,
  );
  const q = fixed(g, [0, 2.26, cz]),
    drip = (R, y, h, p) => {
      place(
        q,
        ring(44, 3, (u, v) => {
          const a = u * PI * 2,
            d = h * (0.45 + 0.55 * abs(sin(a * 4.5 + R * 5)) ** 1.5),
            r = R * [1.05, 1.06, 1.03, 0.9][Math.round(v * 3)];
          return [sin(a) * r, [y - d, y - d * 0.4, y + 0.035, y + 0.05][Math.round(v * 3)], cos(a) * r];
        }),
        p,
      );
      place(q, disc(R * 0.95, 0.04, 24), p, [0, y + 0.035, 0]);
    },
    spr = painted(
      'icing',
      (x, n) => {
        x.fillStyle = '#f7ede2';
        x.fillRect(0, 0, n, n);
        for (let i = 0; i < 26; i++) {
          x.fillStyle = pick(['#d8518a', '#46b8b0', '#f0cf45', '#7a5fd0']);
          x.fillRect(random(0, n) | 0, random(0, n) | 0, 3, 2);
        }
      },
      { g: 0.18 },
    ),
    sp = banded('sponge', [
      ['#c98a4a', 0.42],
      ['#f3e2cf', 0.52],
      ['#c23a4a', 0.58],
      ['#c98a4a', 1],
    ]);
  place(
    q,
    lathe(
      [
        [0, -0.12],
        [0.9, -0.12],
        [0.96, -0.04],
        [0.9, 0],
        [0, 0],
      ],
      24,
    ),
    CREAM,
  );
  place(q, disc(0.8, 0.52, 24), sp, [0, 0.26, 0]);
  drip(0.8, 0.52, 0.3, plain('#e08aa6', { s: 0.5 }));
  place(q, disc(0.5, 0.44, 20), sp, [0, 0.78, 0]);
  drip(0.5, 1.0, 0.24, spr);
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4 + 0.2;
    place(q, ball(0.1, 0.09, 0.1, 8), spr, [sin(a) * 0.66, 0.6, cos(a) * 0.66]);
    place(q, ball(0.07, 0.07, 0.07, 8), plain('#b3182a', { s: 1 }), [sin(a) * 0.66, 0.71, cos(a) * 0.66]);
  }
  const F = [];
  for (let i = 0; i < 5; i++) {
    const a = i * PI * 0.4,
      x = i ? sin(a) * 0.32 : 0,
      z = i ? cos(a) * 0.32 : 0;
    place(
      q,
      disc(0.055, 0.4, 7),
      banded(
        'candle' + (i % 2),
        Array.from({ length: 8 }, (_, j) => [j % 2 ? '#f3ede0' : ['#4a9ad0', '#d8518a'][i % 2], (j + 1) / 8]),
      ),
      [x, 1.24, z],
    );
    const f = moving(q, [x, 1.45, z]);
    place(
      f,
      lathe(
        [
          [0, 0],
          [0.075, 0.09],
          [0.05, 0.2],
          [0, 0.33],
        ],
        7,
      ),
      plain('#ffca4a', { g: 1.7, r: 0, clean: 1 }),
    );
    F.push(f);
  }
  g.animate = (t) =>
    F.forEach((f, i) => {
      f.scale.y = 1 + sin(t * 0.019 + i * 1.9) * 0.2;
      f.rotation.z = sin(t * 0.007 + i) * 0.16;
    });
});
