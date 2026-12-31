// A wall phone with a dial. It doesn’t ring any more.
import * as T from 'three';
import { plainPaint, workbench } from '../../lib/workbench.js';
import { material } from '../../lib/look.js';
import { mix } from '../../lib/core.js';
import { clay } from '../../lib/textures.js';

export const name = 'Telephone';

const red = material(clay, { tint: '#b84a3a', gloss: 0.8 });
const cream = material(clay, { tint: '#e8dfc8', gloss: 0.4 });

export function build() {
  const { add, soft, cord, finish } = workbench();
  const facing = (mesh) => ((mesh.rotation.x = Math.PI / 2), mesh);
  soft(-2.7, 20, -1.9, 2.7, 28, 0, red, { r: 0.7 });
  facing(add(new T.CylinderGeometry(1.95, 2.1, 0.35, 20), cream, 0, 22.8, -2.05));
  for (let i = 0; i < 10; i++) {
    const a = i * 0.55 + 0.4;
    facing(
      add(
        new T.CylinderGeometry(0.27, 0.27, 0.1, 8),
        plainPaint('#17130f'),
        Math.cos(a) * 1.4,
        22.8 + Math.sin(a) * 1.4,
        -2.25,
      ),
    );
  }
  facing(add(new T.CylinderGeometry(0.65, 0.65, 0.16, 12), red, 0, 22.8, -2.25));
  // the receiver
  cord(
    [
      [-2.5, 26.9, -2.5],
      [-1.4, 27.25, -2.8],
      [1.4, 27.25, -2.8],
      [2.5, 26.9, -2.5],
    ],
    0.5,
    red,
    12,
    8,
  );
  for (const side of [-1, 1]) add(new T.CylinderGeometry(0.8, 0.95, 0.9, 12), red, side * 2.4, 26.5, -2.5);
  // the curly cord: a circle that travels along a hanging line
  const curl = [];
  for (let i = 0; i <= 90; i++) {
    const k = i / 90,
      a = i * 1.05,
      r = 0.32 * Math.sin(Math.PI * k) ** 0.3;
    curl.push([
      -2.4 - Math.sin(k * 3.14) * 1.8 + Math.cos(a) * r,
      mix(26, 20.4, k) - Math.sin(k * 3.14) * 7 + Math.sin(a) * 0.1,
      -1.7 + Math.sin(a) * r,
    ]);
  }
  cord(curl, 0.09, red, 220, 4);
  return finish(Math.PI);
}
