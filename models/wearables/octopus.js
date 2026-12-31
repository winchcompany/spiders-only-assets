// An octopus that holds on with eight arms and breathes.
import {
  INKY,
  PI,
  cos,
  drawDot,
  moving,
  onAbdomen,
  painted,
  piece,
  place,
  plain,
  sin,
} from '../../lib/wearing.js';
import { mix, pick, random, smoothstep } from '../../lib/core.js';
import { ball, donut, hose, ring, roundBox } from '../../lib/shapes.js';

export const name = 'Octopus';

export const slot = 'back';

export const build = piece(60, (g) => {
  const sk = painted(
      'octo',
      (x, n) => {
        x.fillStyle = '#c4567f';
        x.fillRect(0, 0, n, n);
        for (let i = 0; i < 24; i++)
          drawDot(x, random(0, n), random(0, n), random(1, 4), pick(['#e58aa8', '#a23c66', '#d9709280']));
      },
      { s: 0.5 },
    ),
    q = moving(g, [0, 2.2, 1.4]);
  place(
    q,
    ring(18, 10, (u, v) => {
      const a = u * PI * 2,
        e = v * PI,
        r = 0.42 + 0.3 * smoothstep(0.25, 0.75, v);
      return [sin(a) * sin(e) ** 0.75 * r * 1.08, v * 1.32 - 0.1, cos(a) * sin(e) ** 0.75 * r + 0.34 * v * v];
    }),
    sk,
  );
  const E = [];
  for (const s of [-1, 1]) {
    place(q, ball(0.22, 0.22, 0.2, 12), sk, [s * 0.33, 0.46, -0.3]);
    const e = moving(q, [s * 0.35, 0.48, -0.42]);
    place(e, ball(0.17, 0.17, 0.12, 12), plain('#f4e6c4', { g: 0.35, clean: 1 }));
    place(e, roundBox(0.2, 0.065, 0.08, 0.03), INKY, [0, 0, -0.1]);
    E.push(e);
  }
  place(q, donut(0.07, 0.035, 10, 6), plain('#8a2c52'), [0, 0.24, -0.44]);

  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4 + 0.39,
      K = [],
      L = 1.12 + (i % 3) * 0.16;
    for (let j = 0; j <= 9; j++) {
      const f = j / 9,
        t = 0.18 + f * L,
        c = smoothstep(0.72, 1, f);
      K.push([
        ...onAbdomen(t - c * 0.12, a + sin(f * 4 + i) * 0.13 + c * 0.35, 0.08 + c * 0.16),
        mix(0.2, 0.05, f),
      ]);
    }
    place(g, hose(K, 18, 7), sk);
    for (let j = 2; j < 9; j += 2) {
      const p = K[j];
      place(g, ball(0.05, 0.05, 0.05, 6), plain('#f0c2cc'), [
        p[0] * 1.03 + cos(a) * K[j][3] * 0.8,
        p[1] + 0.02,
        p[2] - sin(a) * K[j][3] * 0.8,
      ]);
    }
  }
  g.animate = (t) => {
    const b = 1 + sin(t * 0.0022) * 0.035;
    q.scale.set(b, 2 - b, b);
    q.rotation.z = sin(t * 0.0011) * 0.05;
    const w = t % 4600 < 140 ? 0.15 : 1;
    E.forEach((e) => (e.scale.y = w));
  };
});
