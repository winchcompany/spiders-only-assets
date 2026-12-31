// A snow globe with a small red house in it.
import * as T from 'three';
import { wood, plainPaint, workbench } from '../../lib/workbench.js';
import { material } from '../../lib/look.js';
import { random, mix, seeded } from '../../lib/core.js';
import { clay } from '../../lib/textures.js';

export const name = 'Snow globe';

const glass = material(clay, { tint: '#a9dccd', two: true, glow: 0.12, gloss: 1.4, thin: 0.68 });

export function build() {
  const { add, soft, turned, finish } = workbench();
  turned(
    [
      [2.3, 0],
      [2.4, 0.4],
      [2, 1.5],
      [1.7, 1.7],
      [0, 1.7],
    ],
    wood('#8a6446', 0.3),
    0,
    0,
    0,
    16,
  );
  add(new T.SphereGeometry(2.3, 16, 12), glass, 0, 3.7, 0);
  const snow = add(
    new T.SphereGeometry(1.7, 12, 6, 0, 7, 0, Math.PI / 2),
    material(clay, { glow: 0.2 }),
    0,
    1.9,
    0,
  );
  snow.scale.y = 0.45;
  soft(-0.7, 2.5, -0.6, 0.7, 3.6, 0.6, plainPaint('#b8483c', 0.15), { r: 0.05 });
  add(new T.ConeGeometry(1.15, 0.9, 4), plainPaint('#e8e4dc', 0.2), 0, 4.05, 0).rotation.y = Math.PI / 4;
  const flakes = seeded(7, () =>
    Array.from({ length: 22 }, () => {
      const flake = add(new T.SphereGeometry(0.09, 4, 3), plainPaint('#ffffff', 0.7), 0, 0, 0);
      const [a, r] = [random(0, 6.28), 1.5 * Math.sqrt(Math.random())];
      return { flake, a, r, from: random(0, 1), speed: random(0.00006, 0.00012) };
    }),
  );
  const model = finish();
  // they sink, and start again at the top
  model.animate = (t) =>
    flakes.forEach(({ flake, a, r, from, speed }) => {
      const k = (from + t * speed) % 1;
      const turn = a + t * 0.0002;
      flake.position.set(Math.cos(turn) * r, mix(5.2, 2.6, k), Math.sin(turn) * r);
    });
  model.animate(0);
  return model;
}
