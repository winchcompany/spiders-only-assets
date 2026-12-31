// A snail shell: one tube that grows while it curls.
import { PI, cos, max, painted, piece, place, plain, sin } from '../../lib/wearing.js';
import { ball, hose } from '../../lib/shapes.js';

export const name = 'Snail shell';

export const slot = 'back';

export const build = piece(57, (g) => {
  const m = painted(
      'shell',
      (x, n) => {
        const q = x.createLinearGradient(0, 0, n, 0);
        for (const [a, c] of [
          [0, '#e2bd86'],
          [0.22, '#8d5730'],
          [0.34, '#d9a868'],
          [0.5, '#f0d6a4'],
          [0.66, '#d9a868'],
          [0.78, '#8d5730'],
          [1, '#e2bd86'],
        ])
          q.addColorStop(a, c);
        x.fillStyle = q;
        x.fillRect(0, 0, n, n);
        x.fillStyle = '#6b3a1c99';
        for (let i = 0; i < 16; i++) x.fillRect(0, i * 8, n, 3);
        x.fillStyle = '#f6e6c455';
        for (let i = 0; i < 16; i++) x.fillRect(0, i * 8 + 4, n, 1);
      },
      { n: 128, s: 0.4 },
    ),
    K = [],
    Nt = 4.4;

  for (let i = 0; i <= 60; i++) {
    const f = i / 60,
      a = f * Nt * PI * 2,
      R = 1.0 * Math.exp(-a * 0.088) - 0.03,
      r = (0.4 + 0.1 * max(0, 1 - f * 14)) * Math.exp(-a * 0.088);
    K.push([f ** 0.9 * 0.5, 3.0 - cos(a - 0.35) * R * 1.02, 1.5 - sin(a - 0.35) * R, r]);
  }
  place(g, hose(K, 130, 11), m, [-0.14, 0, 0]);
  place(g, ball(0.62, 0.34, 0.7, 14), plain('#b98a5c'), [-0.08, 2.2, 1.42]);
});
