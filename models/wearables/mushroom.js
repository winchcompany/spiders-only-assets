// Three toadstools on a patch of moss.
import {
  PI,
  cos,
  fixed,
  hatWall,
  headTop,
  painted,
  piece,
  place,
  plain,
  putOn,
  sin,
} from '../../lib/wearing.js';
import { mix, pick, random } from '../../lib/core.js';
import { ball, hose, lathe, ring } from '../../lib/shapes.js';

export const name = 'Mushroom';

export const slot = 'hat';

export const build = piece(21, (g) => {
  const moss = painted('moss', (x, n) => {
      x.fillStyle = '#3f5a2a';
      x.fillRect(0, 0, n, n);
      for (let i = 0; i < 260; i++) {
        x.fillStyle = pick(['#587a36', '#2f4520', '#6c8f40', '#46632d']);
        x.fillRect(random(0, n) | 0, random(0, n) | 0, 2, 3);
      }
    }),
    gill = painted('gill', (x, n) => {
      x.fillStyle = '#e6d6b4';
      x.fillRect(0, 0, n, n);
      x.fillStyle = '#a78a5e';
      for (let i = 0; i < 22; i++) x.fillRect(i * 3, 0, 1, n);
    }),
    capSkin = painted(
      'mcap',
      (x, n) => {
        const q = x.createLinearGradient(0, 0, 0, n);
        q.addColorStop(0, '#d9572c');
        q.addColorStop(0.6, '#b8321f');
        q.addColorStop(1, '#7a1d16');
        x.fillStyle = q;
        x.fillRect(0, 0, n, n);
      },
      { s: 0.45 },
    ),
    stalk = plain('#e4d8bd');
  putOn(
    g,
    hatWall(
      [
        [1, 0.02],
        [0.98, 0.14],
        [0.7, 0.27],
        [0.3, 0.3],
        [0.001, 0.3],
      ],
      {
        rx: 0.8,
        rz: 0.66,
        f: (p, a, v, i) =>
          i < 3 ? [p[0] * (1 + 0.08 * sin(a * 5)), p[1], p[2] * (1 + 0.08 * cos(a * 4))] : p,
      },
    ),
    moss,
  );
  const mush = (x, z, h, R, lx, lz, dotCount) => {
    const q = fixed(g, [x, headTop(x, z) - 0.02, z], [lx, 0, lz]);
    place(
      q,
      lathe(
        [
          [R * 0.34, 0],
          [R * 0.27, h * 0.3],
          [R * 0.22, h * 0.7],
          [R * 0.25, h],
        ],
        10,
      ),
      stalk,
    );
    place(
      q,
      ring(14, 2, (u, v) => {
        const a = u * PI * 2,
          r = R * mix(0.24, 0.46, v);
        return [sin(a) * r, h * 0.66 - v * v * 0.14 * R + 0.02 * sin(a * 6) * v, cos(a) * r];
      }),
      stalk,
    );
    const D = [
      [1, 0.0],
      [1.02, 0.1],
      [0.96, 0.3],
      [0.78, 0.54],
      [0.48, 0.71],
      [0.2, 0.77],
      [0, 0.78],
    ];
    place(
      q,
      lathe(
        D.map((k) => [k[0] * R, h + (k[1] - 0.12) * R]),
        20,
      ),
      capSkin,
    );
    place(
      q,
      ring(20, 2, (u, v) => {
        const a = u * PI * 2,
          r = R * mix(0.2, 1, v);
        return [sin(a) * r, h + R * (0.1 - 0.22 * v), cos(a) * r];
      }),
      gill,
    );
    for (let i = 0; i < dotCount; i++) {
      const a = i * 2.4 + 0.5,
        e = 0.18 + (i / dotCount) * 1.05,
        r = sin(e),
        y = 0.78 * cos(e);
      place(
        q,
        ball(0.13 * R * random(0.7, 1.15), 0.05 * R + 0.015, 0.12 * R, 7),
        plain('#f1e6cd'),
        [sin(a) * r * R, h + (y - 0.12) * R, cos(a) * r * R],
        [e * cos(a), 0, -e * sin(a)],
      );
    }
  };
  mush(-0.05, 0.0, 0.72, 0.78, 0.06, 0.05, 15);
  mush(0.6, -0.3, 0.4, 0.4, -0.2, -0.35, 8);
  mush(-0.6, -0.28, 0.26, 0.3, -0.25, 0.4, 6);
  for (let i = 0; i < 9; i++) {
    const a = i * 0.7;
    place(
      g,
      hose(
        [
          [sin(a) * 0.6, 0.1, cos(a) * 0.48, 0.04],
          [sin(a) * 0.75, 0.38, cos(a) * 0.6, 0.01],
        ],
        3,
        4,
      ),
      plain('#5e7f3a'),
    );
  }
});
