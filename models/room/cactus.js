// A cactus in a pot. The ribs are a wave around a lathe shape.
import * as T from 'three';
import { plainPaint, workbench } from '../../lib/workbench.js';
import { material } from '../../lib/look.js';
import { velvet } from '../../lib/textures.js';

export const name = 'Cactus';

const green = material(velvet, { tint: '#7fb878', glow: 0.14 });

export function build() {
  const { add, cord, pot, finish } = workbench();
  const ribbed = (x, y, z, r, h) => {
    const rows = [
      [0.7, 0],
      [1, 0.25],
      [1, 0.7],
      [0.7, 0.93],
      [0, 1],
    ].map(([w, up]) => new T.Vector2(w * r, up * h));
    const shape = new T.LatheGeometry(rows, 32);
    const { position } = shape.attributes;
    for (let i = 0; i < position.count; i++) {
      const k = 1 + 0.12 * Math.cos(Math.atan2(position.getZ(i), position.getX(i)) * 8);
      position.setX(i, position.getX(i) * k);
      position.setZ(i, position.getZ(i) * k);
    }
    shape.computeVertexNormals();
    add(shape, green, x, y, z);
  };
  pot(0, 0, 0, 1.9, 3.2);
  ribbed(0, 2.6, 0, 1.25, 4.6);
  // one arm
  ribbed(0, 4.6, 1.7, 0.6, 2.1);
  cord(
    [
      [0, 4.6, 0.8],
      [0, 4.5, 1.4],
      [0, 4.9, 1.7],
    ],
    0.45,
    green,
    4,
    6,
  );
  add(new T.SphereGeometry(0.42, 7, 5), plainPaint('#e87a9a', 0.3), 0, 7.4, 0);
  return finish(Math.PI / 2);
}
