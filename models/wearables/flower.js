// A daisy that was picked a few days ago.
import { PI, abs, cos, headTop, moving, painted, piece, place, plain, sin } from '../../lib/wearing.js';
import { ball, donut, hose, petal, surface } from '../../lib/shapes.js';
import { pick, random } from '../../lib/core.js';

export const name = 'Flower';

export const slot = 'hat';

export const build = piece(2, (g) => {
  const st = plain('#5a6a34'),
    lf = painted('dleaf', (x, n) => {
      x.fillStyle = '#66743a';
      x.fillRect(0, 0, n, n);
      x.fillStyle = '#8a7a3e';
      x.fillRect(0, 0, n, 18);
      x.fillStyle = '#3f4a26';
      x.fillRect(29, 0, 5, n);
    }),
    pt = painted('dais', (x, n) => {
      const q = x.createLinearGradient(0, n, 0, 0);
      q.addColorStop(0, '#8c7f56');
      q.addColorStop(0.3, '#c9bd9d');
      q.addColorStop(0.85, '#d4c8ac');
      q.addColorStop(1, '#a5835f');
      x.fillStyle = q;
      x.fillRect(0, 0, n, n);
      x.fillStyle = '#7d6c4a77';
      for (const c of [14, 27, 37, 51]) x.fillRect(c, 8 + (c % 9), 2, n);
    }),
    B = [0.34, headTop(0.34, -0.02), -0.02];
  place(
    g,
    hose(
      [
        [B[0], B[1] - 0.05, B[2], 0.06],
        [B[0] + 0.1, B[1] + 0.3, 0.04, 0.052],
        [B[0] + 0.02, B[1] + 0.62, 0.06, 0.05],
        [B[0] - 0.13, B[1] + 0.86, -0.02, 0.047],
        [B[0] - 0.2, B[1] + 0.92, -0.16, 0.055],
      ],
      12,
      5,
    ),
    st,
  );
  place(g, petal(0.62, 0.26, 0.1, 0.5, 0.8), lf, [B[0] + 0.08, B[1] + 0.26, 0.04], [-0.9, -1.1, 0.2]);
  place(g, petal(0.36, 0.18, 0.12, -0.1, 0.8), lf, [B[0] + 0.06, B[1] + 0.45, 0.06], [-0.7, 1.5, 0]);
  for (let i = 0; i < 4; i++)
    place(
      g,
      donut(0.085 + (i % 2) * 0.02, 0.014, 8, 4),
      plain('#a9a89c'),
      [B[0] + 0.02 + i * 0.012, B[1] + 0.03 + i * 0.045, 0.0],
      [PI / 2 + 0.25 * (i % 2 ? 1 : -1), 0.2 * (i - 1.5), 0],
    );
  for (const a of [0.3, 1.9, 3.4, 5])
    place(
      g,
      hose(
        [
          [B[0], B[1] + 0.1, 0, 0.014],
          [B[0] + sin(a) * 0.3, headTop(B[0] + sin(a) * 0.3, cos(a) * 0.3) + 0.01, cos(a) * 0.3, 0.01],
        ],
        4,
        4,
      ),
      plain('#a9a89c'),
    );
  const h = moving(g, [B[0] - 0.2, B[1] + 0.92, -0.17], [0.32, 0.12, 0.1]),
    N = 11,
    L = [0.56, 0.5, 0.6, 0.44, 0, 0.52, 0.58, 0.4, 0.55, 0.62, 0.47],
    W_ = [0.2, 0.24, 0.19, 0.22, 0, 0.18, 0.23, 0.2, 0.25, 0.19, 0.21];
  for (let i = 0; i < N; i++) {
    if (!L[i]) continue;
    const a = (i / N) * PI * 2 + [0.05, -0.08, 0.1, 0, 0, -0.1, 0.04, 0.12, -0.05, 0.03, -0.06][i],
      l = L[i],
      w = W_[i],
      hang = i === 6 ? 0.55 : 0,
      G = surface(2, 4, (u, v) => {
        const s = (u - 0.5) * 2,
          k = [0.42, 0.8, 1, 0.95, 0.5][Math.round(v * 4)];
        return [
          ((s * w) / 2) * k + 0.03 * sin(v * 3 + i),
          0.08 + v * l * (1 - (v > 0.9 ? (abs(s) ? 0.0 : 0.1) : 0)),
          -s * s * 0.05 + (0.06 + (0.16 * ((i * 7) % 5)) / 4 - 0.1) * v * v * 1.6 + hang * v * v,
        ];
      });
    place(h, G, pt, [0, 0, -0.02 + (i % 2) * 0.025], [0, 0, a]);
  }
  place(
    h,
    ball(0.17, 0.16, 0.1, 8),
    painted('dmid', (x, n) => {
      x.fillStyle = '#7a5320';
      x.fillRect(0, 0, n, n);
      for (let i = 0; i < 120; i++) {
        x.fillStyle = pick(['#b98a2c', '#94661f', '#4a3014', '#c79b3e']);
        x.fillRect(random(0, n) | 0, random(0, n) | 0, 4, 4);
      }
    }),
    [0.01, -0.01, -0.06],
  );
  place(h, ball(0.12, 0.12, 0.1, 7), st, [0, 0, 0.06]);
  g.animate = (t) => {
    h.rotation.z = 0.1 + sin(t * 0.0013) * 0.06;
    h.rotation.x = 0.32 + sin(t * 0.0019) * 0.05;
  };
});
