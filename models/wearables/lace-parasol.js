// A torn lace parasol that sways.
import { DULL, PI, SOOT, belt, cos, lace, max, moving, piece, place, plain, sin } from '../../lib/wearing.js';
import { ball, donut, hose, surface } from '../../lib/shapes.js';
import { mix, smoothstep } from '../../lib/core.js';

export const name = 'Lace parasol';

export const slot = 'back';

export const build = piece(63, (g) => {
  belt(g, 1.2, 0.1, SOOT);
  const q = moving(g, [0.12, 2.2, 1.2], [0.5, 0, -0.16]),
    L = 1.95,
    cl = lace('lace2', '#77707a', 9),
    N = 8;
  place(
    q,
    hose(
      [
        [0.0, -0.25, 0, 0.045],
        [0, 0.6, 0, 0.035],
        [0, L + 0.42, 0, 0.03],
      ],
      8,
      6,
    ),
    plain('#3b2a22', { s: 0.4 }),
  );
  place(q, donut(0.13, 0.035, 10, 5), plain('#3b2a22', { s: 0.4 }), [0.12, -0.28, 0]);
  place(q, ball(0.05, 0.12, 0.05, 7), DULL, [0, L + 0.48, 0]);
  const at = (i, v) => {
    const a = (i / N) * PI * 2,
      b = i % N === 3 ? 0.2 * v * v : 0;
    return [sin(a) * 1.32 * v, L + 0.34 - (0.62 + b * 2) * v ** 1.8 - b, cos(a) * 1.32 * v];
  };
  for (let i = 0; i < N; i++) {
    const torn = i === 2 || i === 5;
    place(
      q,
      surface(5, 6, (u, v) => {
        const w = 1 - v,
          k = max(0.03, w),
          A = at(i, k),
          D = at(i + 1, k),
          s = sin(u * PI),
          e = (torn ? 0.75 : 0.12) * s * smoothstep(0.55, 1, w) * (torn ? 1 + 0.3 * sin(u * 22) : 1);
        return [
          mix(A[0], D[0], u) * (1 - e * 0.35),
          mix(A[1], D[1], u) + s * 0.07 * w + e * 0.22,
          mix(A[2], D[2], u) * (1 - e * 0.35),
        ];
      }),
      i % 2 ? cl : plain('#3b2f3b', { r: 0.4 }),
    );
    place(
      q,
      hose(
        [0.03, 0.4, 0.75, 1.04].map((v) => [...at(i, v), 0.02]),
        8,
        4,
      ),
      SOOT,
    );
    place(q, ball(0.035, 0.035, 0.035, 6), DULL, at(i, 1.04));
    place(
      q,
      hose(
        [
          [0, L - 0.42, 0, 0.012],
          [...at(i, 0.55), 0.012],
        ],
        3,
        4,
      ),
      SOOT,
    );
  }
  g.animate = (t) => {
    q.rotation.y = sin(t * 0.0006) * 0.35;
    q.rotation.z = -0.16 + sin(t * 0.0012) * 0.03;
  };
});
