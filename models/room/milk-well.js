// A small brick well, full to the brim with milk. No two bricks sit quite straight.
import * as T from 'three';
import { plainPaint, workbench } from '../../lib/workbench.js';
import { material, texture } from '../../lib/look.js';
import { random, seeded } from '../../lib/core.js';
import { darkGrain, speckle, white } from '../../lib/textures.js';

export const name = 'Milk well';

const RADIUS = 4.4;
const brick = (base, light) =>
  material(
    texture(32, 32, (x) => {
      x.fillStyle = base;
      x.fillRect(0, 0, 32, 32);
      speckle(x, 32, 32, 230, ['#0004', light, '#3a1a1266']);
    }),
    { glow: 0.12 },
  );
const red = brick('#8d4a35', '#c9785a66');
const pale = brick('#a5674c', '#d9a07a55');

export function build() {
  const { add, finish } = workbench();
  const count = 15,
    wall = RADIUS + 0.75;
  seeded(3, () => {
    for (let row = 0; row < 2; row++)
      for (let i = 0; i < count; i++) {
        const a = ((i + row * 0.5) / count) * Math.PI * 2;
        const one = new T.BoxGeometry((wall * 2 * Math.PI) / count - 0.18, 0.78, 1.5 + row * 0.12);
        const mesh = add(
          one,
          (i * 7 + row * 3) % 4 ? red : pale,
          Math.sin(a) * wall,
          0.4 + row * 0.84,
          Math.cos(a) * wall,
        );
        mesh.rotation.set(random(-0.03, 0.03), a + random(-0.05, 0.05), random(-0.04, 0.04));
      }
  });
  add(
    new T.CylinderGeometry(RADIUS + 1.2, RADIUS + 1.2, 1.2, 15, 1, true),
    material(darkGrain, { tint: '#6a5a4c' }),
    0,
    0.6,
    0,
  );
  const flat = (geometry, mat, y) => {
    const mesh = add(geometry, mat, 0, y, 0);
    mesh.rotation.x = -Math.PI / 2;
    return mesh;
  };
  flat(
    new T.CircleGeometry(RADIUS + 0.1, 18),
    material(white, { tint: '#dfeaf2', glow: 0.62, still: true }),
    1.2,
  );
  // rings that spread and fade, and bubbles that come up and pop
  const rings = [0, 1, 2].map((i) =>
    flat(
      new T.RingGeometry(0.9, 1, 28),
      material(white, { tint: '#ffffff', glow: 1.1, still: true, thin: 0.2 }),
      1.24 + i * 0.02,
    ),
  );
  const bubbles = Array.from({ length: 5 }, () =>
    add(new T.SphereGeometry(0.3, 6, 5), plainPaint('#ffffff', 0.8), 0, 1.2, 0),
  );
  const model = finish();
  model.animate = (t) => {
    rings.forEach((ring, i) => {
      const k = (t / 4200 + i / 3) % 1;
      ring.scale.setScalar(0.4 + k * (RADIUS - 0.6));
      ring.material.uniforms.thin.value = 0.2 + k * 0.8;
    });
    bubbles.forEach((bubble, i) => {
      const n = t / 1600 + i * 0.37,
        k = n % 1,
        a = Math.floor(n) * 2.4 + i * 1.9;
      const r = RADIUS * (0.25 + ((i * 3 + Math.floor(n)) % 5) * 0.13);
      bubble.position.set(Math.cos(a) * r, 1.1 + k * 0.22, Math.sin(a) * r);
      bubble.scale.setScalar(Math.max(0.001, Math.sin(k * Math.PI)));
    });
  };
  model.animate(0);
  return model;
}
