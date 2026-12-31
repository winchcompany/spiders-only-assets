// A dented helmet with a slit to look through and a plume that moves.
import {
  BRASS,
  PI,
  abs,
  cos,
  drawDot,
  moving,
  painted,
  piece,
  place,
  plain,
  sin,
} from '../../lib/wearing.js';
import { mix, random, smoothstep } from '../../lib/core.js';
import { ball, disc, hose, ring, surface } from '../../lib/shapes.js';

export const name = 'Knight helmet';

export const slot = 'hat';

export const build = piece(16, (g) => {
  const st = painted(
      'steel',
      (x, n) => {
        const q = x.createLinearGradient(0, 0, 0, n);
        q.addColorStop(0, '#8e8f8c');
        q.addColorStop(0.5, '#6d6e6c');
        q.addColorStop(1, '#46443f');
        x.fillStyle = q;
        x.fillRect(0, 0, n, n);
        for (let i = 0; i < 7; i++) {
          const a = random(0, n),
            b = random(0, n),
            e = random(3, 9);
          x.fillStyle = '#6a432a66';
          x.fillRect(a, b, e, e * 0.7);
        }
        x.strokeStyle = '#c8c4b844';
        for (let i = 0; i < 7; i++) {
          x.beginPath();
          x.moveTo(random(0, n), random(0, n));
          x.lineTo(random(0, n), random(0, n));
          x.stroke();
        }
      },
      { s: 1, r: 0.3 },
    ),
    rimAt = (a) => {
      const f = (1 + cos(a)) / 2;
      return mix(-0.42, 0.13, smoothstep(0.62, 0.8, f));
    },
    P = (a, b, k = 1) => {
      const y0 = rimAt(a),
        e = (b * PI) / 2;
      return [
        sin(a) * 1.36 * cos(e) ** 0.8 * k,
        mix(y0, 1.02, sin(e)) * k,
        0.02 - cos(a) * 1.02 * cos(e) ** 0.8 * k,
      ];
    };
  place(
    g,
    ring(36, 10, (u, v) => P(u * PI * 2, v)),
    st,
  );
  place(
    g,
    hose(
      Array.from({ length: 49 }, (_, i) => [...P((i / 48) * PI * 2, 0.015, 1.015), 0.06]),
      80,
      6,
    ),
    BRASS,
  );
  place(
    g,
    hose(
      [
        [0, 0.24, -1.0, 0.05],
        [0, 0.72, -0.8, 0.075],
        [0, 1.02, -0.3, 0.09],
        [0, 1.04, 0.2, 0.09],
        [0, 0.72, 0.78, 0.075],
        [0, 0.1, 1.02, 0.05],
      ],
      20,
      6,
    ),
    st,
  );
  const visorAt = (u, v, k = 1) => {
    const a = (u - 0.5) * 2.5,
      e = mix(0.3, 1.0, v),
      n_ = Math.exp(-((a / 0.42) ** 2)),
      r = (1.13 + 0.36 * n_ * sin(v * PI)) * k;
    return [sin(a) * r * 1.22 * cos(e * 0.62), 0.16 + sin(e) * r * 0.92, -0.02 - cos(a) * r * cos(e) * 1.12];
  };
  for (const k of [1, 0.95])
    place(
      g,
      surface(20, 8, (u, v) => visorAt(u, v, k)),
      k === 1
        ? painted(
            'visor',
            (x, n) => {
              st.f(x, n);
              x.fillStyle = '#0c0c10';
              for (const s of [-1, 1]) {
                x.fillRect(64 + s * 20 - 13, 54, 26, 7);
                for (let i = 0; i < 3; i++)
                  for (let j = 0; j < 3; j++) drawDot(x, 64 + s * (10 + i * 7), 82 + j * 9, 2, '#0c0c10');
              }
            },
            { n: 128, s: 1, r: 0.3 },
          )
        : plain('#3b3a37'),
    );
  place(
    g,
    hose(
      Array.from({ length: 21 }, (_, i) => [...visorAt(i / 20, 0), 0.045]),
      24,
      5,
    ),
    BRASS,
  );
  place(
    g,
    hose(
      Array.from({ length: 21 }, (_, i) => [...visorAt(i / 20, 1), 0.045]),
      24,
      5,
    ),
    BRASS,
  );
  for (const s of [-1, 1]) place(g, ball(0.09, 0.16, 0.16, 10), BRASS, [s * 1.24, 0.3, -0.28]);
  place(g, disc(0.13, 0.2, 10), BRASS, [0, 1.1, 0.3], [0.3, 0, 0]);
  const f = moving(g, [0, 1.16, 0.32]);
  for (let i = 0; i < 7; i++) {
    const s = (i - 3) / 3;
    place(
      f,
      hose(
        [
          [0, 0, 0, 0.07],
          [s * 0.1, 0.4, 0.06, 0.13],
          [s * 0.26, 0.62 - abs(s) * 0.08, 0.42, 0.16],
          [s * 0.36, 0.36, 0.86, 0.13],
          [s * 0.4, -0.12 - abs(s) * 0.1, 1.06, 0.02],
        ],
        10,
        6,
      ),
      plain(i % 2 ? '#74383a' : '#5a2c30', { r: 0.15 }),
    );
  }
  g.animate = (t) => {
    f.rotation.x = sin(t * 0.0021) * 0.05;
    f.rotation.z = sin(t * 0.0015) * 0.05;
  };
});
