// Four see-through wings with veins. One is torn.
import { PI, abs, cos, moving, painted, piece, place, plain, sin } from '../../lib/wearing.js';
import { clamp, pick, random } from '../../lib/core.js';
import { ball, hose, surface } from '../../lib/shapes.js';

export const name = 'Fairy wings';

export const slot = 'back';

export const build = piece(59, (g) => {
  const wp = (k, torn) =>
      painted(
        k,
        (x, n) => {
          const q = x.createLinearGradient(0, 0, n, 0);
          q.addColorStop(0, '#a8874a');
          q.addColorStop(0.3, '#a9a98c');
          q.addColorStop(0.65, '#8fa3a6');
          q.addColorStop(1, '#8f86a6');
          x.fillStyle = q;
          x.fillRect(0, 0, n, n);
          for (let i = 0; i < 7; i++) {
            const a = random(0, n),
              b = random(0, n),
              r = random(10, 26),
              h = x.createRadialGradient(a, b, 0, a, b, r);
            h.addColorStop(0, ['#7fb0a244', '#b088a844', '#c0a86044'][i % 3]);
            h.addColorStop(1, '#0000');
            x.fillStyle = h;
            x.fillRect(0, 0, n, n);
          }
          x.strokeStyle = '#3a2a1c';
          const veins = [];
          for (let i = 0; i < 7; i++)
            veins.push((e) => [e * n, n * 0.5 + (i - 3) * (n * 0.15) * e ** 0.75 + 4 * sin(e * 5 + i)]);
          veins.forEach((f, i) => {
            x.lineWidth = i % 3 ? 1.6 : 2.6;
            x.beginPath();
            for (let e = 0; e <= 1; e += 0.05) x.lineTo(...f(e));
            x.stroke();
            if (i)
              for (let e = 0.24 + (i % 2) * 0.06; e < 1; e += 0.13) {
                x.lineWidth = 1.1;
                x.beginPath();
                x.moveTo(...f(e));
                x.lineTo(...veins[i - 1](e + 0.05));
                x.stroke();
              }
          });
          x.fillStyle = '#3a2a1c';
          x.fillRect(n * 0.72, n * 0.1, 9, 4);
        },
        { n: 128, g: 0.06, s: 0.5, r: 0.5, t: 0.1, clean: 1 },
      ),
    up = wp('fw1'),
    lo = wp('fw2'),
    ed = plain('#33241a', { r: 0.4 }),
    out = (l, w, tear) => {
      const P = [];
      for (let i = 0; i <= 30; i++) {
        const a = (i / 30) * PI * 2,
          c = (1 - cos(a)) / 2;
        let x = l * c ** 0.85,
          y = sin(a) * w * (0.22 + 0.78 * c) * 0.72 + 0.05 * l * c * c;
        if (tear && i > 16 && i < 21) {
          const k = 1 - 0.24 * (1 - abs(i - 18.5) / 2.5);
          x *= k - 0.03 * (i % 2);
          y *= k;
        }
        P.push([x, y]);
      }
      return P;
    };
  const W_ = [];
  for (const s of [-1, 1]) {
    const q = moving(g, [s * 0.2, 2.16, 1.3]);
    for (const [l, w, r, p] of [
      [2.45, 0.9, 0.62, up],
      [1.55, 0.72, -0.06, lo],
    ]) {
      const D = out(l, w, s > 0 && p === up).map(([x, y]) => [
        (x * cos(r) - y * sin(r)) * s,
        x * sin(r) + y * cos(r),
      ]);
      place(
        q,
        surface(30, 5, (u, v) => {
          const e = D[Math.round(u * 30)],
            x = e[0] * v,
            y = e[1] * v;
          return [x, y, 0.09 * sin(v * PI * 1.6 + u * 5) * v];
        }),
        p,
      );
      const G = q.children[q.children.length - 1].geometry,
        U_ = G.attributes.uv,
        A = G.attributes.position;
      for (let i = 0; i < A.count; i++) {
        const x = A.getX(i) * s,
          y = A.getY(i);
        U_.setXY(
          i,
          clamp((x * cos(r) + y * sin(r)) / l, 0, 1),
          clamp(0.5 + ((y * cos(r) - x * sin(r)) / w) * 0.62, 0, 1),
        );
      }
      place(
        q,
        hose(
          D.map((e, i) => [...e, 0.09 * sin(PI * 1.6 + (i / 30) * 5), i > 14 ? 0.018 : 0.036]),
          60,
          4,
        ),
        ed,
      );
    }
    W_.push([q, s]);
  }
  place(
    g,
    ball(0.24, 0.13, 0.3, 10),
    painted('wfur', (x, n) => {
      for (let i = 0; i < 240; i++) {
        x.fillStyle = pick(['#6b563a', '#4d3b26', '#8a7350']);
        x.fillRect(random(0, n) | 0, random(0, n) | 0, 2, 6);
      }
    }),
    [0, 2.22, 1.3],
  );
  g.animate = (t) =>
    W_.forEach(([q, s]) => {
      const b = sin(t * 0.0013) > 0.7 ? sin(t * 0.05) * 0.16 : 0;
      q.rotation.y = -s * (0.42 + sin(t * 0.0021) * 0.16 + b);
      q.rotation.x = 0.2;
    });
});
