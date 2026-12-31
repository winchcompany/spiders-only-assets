// A glass tank with soil, moss, a fern, a branch and a heat lamp. Somebody left the lid open.
import * as T from 'three';
import { plainPaint, black, leafGreens, workbench } from '../../lib/workbench.js';
import { material, texture } from '../../lib/look.js';
import { mix } from '../../lib/core.js';
import { noise, clay, knit, woodGrain, dirt, darkGrain, white } from '../../lib/textures.js';

export const name = 'Glass tank';

const glass = material(white, { tint: '#a8d0c4', glow: 0.1, two: true, gloss: 0.2, thin: 0.95 });
const plastic = material(darkGrain, { tint: '#6a625c', gloss: 0.5, glow: 0.1 });
const seam = material(white, { tint: '#8fb0a6', glow: 0.2, gloss: 0.4 });
const twig = material(woodGrain, { tint: '#c8966c', glow: 0.2 });
const mesh = texture(32, 32, (x) => {
  x.clearRect(0, 0, 32, 32);
  x.fillStyle = '#4a4e4c';
  for (let i = 0; i < 32; i += 4) {
    x.fillRect(i, 0, 1, 32);
    x.fillRect(0, i, 32, 1);
  }
});

// the tank itself, from one corner to the other
const [X0, X1, Y0, Y1, Z0, Z1] = [30.4, 49.4, 28, 39.4, 44.2, 53.6];

export function build() {
  const { add, soft, turned, cord, sheet, leaf, finish } = workbench();
  const bar = (x0, y0, z0, x1, y1, z1, mat = plastic) => soft(x0, y0, z0, x1, y1, z1, mat, { r: 0.1 });

  // black trim at the bottom and the top, clear corners, four panes
  for (const [y, h] of [
    [Y0, 0.95],
    [Y1 - 0.6, 0.6],
  ]) {
    bar(X0, y, Z1 - 0.35, X1, y + h, Z1);
    bar(X0, y, Z0, X0 + 0.35, y + h, Z1);
    bar(X1 - 0.35, y, Z0, X1, y + h, Z1);
    bar(X0, y, Z0, X1, y + h, Z0 + 0.35);
  }
  for (const x of [X0 + 0.06, X1 - 0.22])
    for (const z of [Z0 + 0.06, Z1 - 0.22]) bar(x, Y0 + 0.9, z, x + 0.16, Y1 - 0.5, z + 0.16, seam);
  const pane = (w, x, z, turn) => (add(new T.PlaneGeometry(w, 10), glass, x, 33.8, z).rotation.y = turn);
  pane(18.5, 39.9, Z0 + 0.18, 0);
  pane(18.5, 39.9, Z1 - 0.18, 0);
  pane(9, X0 + 0.18, 48.9, Math.PI / 2);
  pane(9, X1 - 0.18, 48.9, Math.PI / 2);

  // the mesh lid, slid back over one half
  add(
    new T.PlaneGeometry(10.6, 9),
    material(mesh, { two: true, rep: [7, 6] }),
    35.6,
    Y1 + 0.2,
    48.9,
  ).rotation.x = -Math.PI / 2;
  for (const [x0, z0, x1, z1] of [
    [30.2, 44, 41.2, 44.35],
    [30.2, 53.45, 41.2, 53.8],
    [30.2, 44, 30.55, 53.8],
    [40.85, 44, 41.2, 53.8],
  ])
    bar(x0, Y1 + 0.02, z0, x1, Y1 + 0.4, z1);

  // soil that rises toward the back. Everything planted asks ground() how high it is there
  const ground = (x, z) => Y0 + 1.5 + ((z - Z0) / 9.4) * 1.1 + noise(x * 0.35, z * 0.35, 64, 9) * 0.5;
  sheet(
    18,
    9,
    (a, b) => {
      const [x, z] = [X0 + 0.3 + a * 18.4, Z1 - 0.3 - b * 8.8];
      return [x, ground(x, z), z];
    },
    material(dirt, { tint: '#c08a5a', glow: 0.18 }),
    4,
    2,
  );
  const side = material(dirt, { tint: '#8a5f3e', glow: 0.14, two: true });
  for (const [x0, z0, x1, z1] of [
    [X0 + 0.3, Z0 + 0.3, X1 - 0.3, Z0 + 0.3],
    [X0 + 0.3, Z1 - 0.3, X0 + 0.3, Z0 + 0.3],
    [X1 - 0.3, Z0 + 0.3, X1 - 0.3, Z1 - 0.3],
  ])
    sheet(
      12,
      1,
      (k, h) => {
        const [x, z] = [mix(x0, x1, k), mix(z0, z1, k)];
        return [x, mix(Y0 + 0.3, ground(x, z), h), z];
      },
      side,
      4,
      0.5,
    );

  // moss and pebbles
  const moss = material(knit, { tint: '#6f9a3c', glow: 0.14 });
  for (const [x, z, r] of [
    [33, 52, 1.3],
    [34.7, 52.6, 0.9],
    [44.4, 52.4, 1.1],
    [47.9, 46.4, 0.8],
    [32.2, 46.2, 0.7],
  ])
    add(new T.SphereGeometry(r, 10, 6), moss, x, ground(x, z) - 0.12, z).scale.y = 0.38;
  for (let i = 0; i < 9; i++) {
    const [x, z] = [36 + i * 1.35 + Math.sin(i * 5) * 0.4, 45.2 + ((i * 7) % 4) * 0.35];
    const stone = material(clay, { tint: ['#9a948a', '#7a746c', '#b8aa94'][i % 3], glow: 0.12 });
    add(new T.SphereGeometry(0.2 + (i % 3) * 0.09, 7, 5), stone, x, ground(x, z) + 0.03, z).scale.y = 0.6;
  }

  // one branch from corner to corner, with two twigs, and a fern at the back
  cord(
    [
      [32.2, 29.8, 51.8],
      [35.4, 31.6, 51.2],
      [39.2, 33.2, 50.4],
      [43, 35.6, 50.8],
      [47.6, 37.6, 52.2],
    ],
    0.2,
    twig,
    24,
    6,
  );
  cord(
    [
      [37.4, 32.4, 50.7],
      [37.2, 34.2, 50.2],
      [36.2, 35.9, 50.4],
    ],
    0.11,
    twig,
    8,
    5,
  );
  cord(
    [
      [42, 35, 50.6],
      [43.6, 34.8, 49],
      [45.4, 35.6, 48.2],
    ],
    0.1,
    twig,
    8,
    5,
  );
  for (let i = 0; i < 9; i++) {
    const a = i * 0.7 - 1,
      l = 2.2 + (i % 3) * 0.7,
      root = [46.8, ground(46.8, 51.4), 51.4];
    const tip = [
      46.8 + Math.cos(a) * l * 0.75,
      root[1] + 1.6 + (i % 4) * 0.55,
      51.4 - Math.abs(Math.sin(a)) * l * 0.6,
    ];
    leaf(root, tip, 0.28, 0.7, leafGreens[i % 3]);
  }

  // a curl of cork bark to hide under, and a bottle cap of water
  const bark = new T.CylinderGeometry(1.15, 1.15, 3.1, 14, 1, true, -Math.PI / 2, Math.PI);
  add(
    bark,
    material(woodGrain, { tint: '#c89868', two: true, glow: 0.18 }),
    42.2,
    ground(42.2, 48) - 0.15,
    48,
  ).rotation.set(0, 0.4, Math.PI / 2, 'YXZ');
  const y = ground(46.2, 46.6);
  turned(
    [
      [0.72, 0],
      [0.78, 0.08],
      [0.78, 0.34],
      [0.7, 0.36],
      [0.66, 0.14],
      [0, 0.12],
    ],
    material(clay, { tint: '#8fb0c8', gloss: 0.5, two: true, glow: 0.18 }),
    46.2,
    y,
    46.6,
    18,
  );
  add(
    new T.CircleGeometry(0.66, 16),
    material(white, { tint: '#4a6a80', gloss: 1.6, glow: 0.1 }),
    46.2,
    y + 0.24,
    46.6,
  ).rotation.x = -Math.PI / 2;

  // a clamp lamp with a wide metal hood, bulb still on
  add(new T.SphereGeometry(0.62, 12, 9), plainPaint('#ff9a50', 1.5), 45.4, Y1 + 0.75, 49.4);
  turned(
    [
      [2.05, 0],
      [2.1, 0.12],
      [1.75, 1.05],
      [1, 1.85],
      [0.5, 2.1],
      [0.48, 2.9],
      [0, 3],
    ],
    material(darkGrain, { tint: '#a8a098', gloss: 0.8, two: true, glow: 0.1 }),
    45.4,
    Y1 + 0.45,
    49.4,
    18,
  );
  bar(43, Y1 - 0.05, 49.2, 48, Y1 + 0.25, 49.6);
  cord(
    [
      [45.4, Y1 + 3.4, 49.4],
      [45.2, Y1 + 4.8, 51],
      [45.8, Y1 + 4.4, 53.6],
    ],
    0.1,
    black,
    10,
    4,
  );
  return finish(Math.PI);
}
