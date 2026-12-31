// A pink pottery pig with a slot in its back.
import * as T from 'three';
import { plainPaint, workbench } from '../../lib/workbench.js';
import { material } from '../../lib/look.js';
import { clay } from '../../lib/textures.js';

export const name = 'Piggy bank';

const pink = material(clay, { tint: '#d8a0a0', gloss: 0.7 });
const ink = plainPaint('#0a0805');

export function build() {
  const { add, soft, finish } = workbench();
  add(new T.SphereGeometry(1.7, 14, 10), pink, 0, 2.2, 0).scale.set(1.25, 1, 1);
  for (const x of [-1.1, 1.1])
    for (const z of [-0.8, 0.8]) add(new T.CylinderGeometry(0.4, 0.36, 1, 8), pink, x, 0.5, z);
  add(new T.CylinderGeometry(0.6, 0.65, 0.5, 10), pink, 2.2, 2.2, 0).rotation.z = Math.PI / 2;
  for (const side of [-1, 1]) {
    add(new T.ConeGeometry(0.45, 0.8, 5), pink, 1.4, 3.7, side * 0.8).rotation.z = -0.4;
    add(new T.SphereGeometry(0.14, 5, 4), ink, 1.65, 2.8, side * 0.62);
    add(new T.SphereGeometry(0.09, 5, 4), ink, 2.43, 2.24, side * 0.2);
  }
  soft(-0.5, 3.75, -0.12, 0.5, 3.9, 0.12, ink, { r: 0.02 });
  return finish(-Math.PI / 2 + 0.6);
}
