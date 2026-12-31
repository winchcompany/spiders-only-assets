// A glazed lamp with a pleated paper shade, on a small side table.
import * as T from 'three';
import { wood, plainPaint, brass, workbench } from '../../lib/workbench.js';
import { material } from '../../lib/look.js';
import { clay, card } from '../../lib/textures.js';

export const name = 'Table lamp';

const pale = wood('#c8a888');
const dark = wood('#a8845f');

export function build() {
  const { add, soft, turned, leg, cord, finish } = workbench();
  soft(-53, 18.7, 33, -37, 20, 51, pale, { r: 0.4, grain: 1 });
  soft(-52, 16.8, 34, -38, 19, 50, dark, { r: 0.1, grain: 1 });
  soft(-52, 7, 34, -38, 8, 50, pale, { r: 0.25, grain: 1 });
  for (const z of [34.9, 49.1]) for (const x of [-51.1, -38.9]) leg(x, z, 17.6, 0.95, dark);
  add(new T.SphereGeometry(0.55, 8, 6), brass, -37.9, 17.8, 42);
  turned(
    [
      [2.7, 0],
      [2.8, 0.3],
      [1.5, 0.8],
      [1.1, 1.5],
      [2, 2.9],
      [2.4, 4.2],
      [1.9, 5.6],
      [0.8, 6.8],
      [0.6, 7.6],
      [0.9, 7.9],
      [0.4, 8.3],
      [0.35, 9],
    ],
    material(clay, { tint: '#7fa39a', gloss: 0.8 }),
    -47,
    20,
    44,
    16,
  );
  // pleats: every second line of the shade is pushed out a little
  const shade = new T.CylinderGeometry(3.5, 6, 7, 48, 4, true);
  const { position } = shade.attributes;
  for (let i = 0; i < position.count; i++) {
    const k = 1 + (i % 2 ? 0.018 : -0.018);
    position.setX(i, position.getX(i) * k);
    position.setZ(i, position.getZ(i) * k);
  }
  shade.computeVertexNormals();
  add(shade, material(card, { tint: '#ffc37a', two: true, glow: 0.95 }), -47, 31.2, 44);
  for (const [r, y] of [
    [3.5, 34.7],
    [6, 27.7],
  ])
    add(new T.TorusGeometry(r, 0.16, 5, 24), brass, -47, y, 44).rotation.x = Math.PI / 2;
  add(new T.SphereGeometry(1, 9, 7), plainPaint('#fff0c0', 1.6), -47, 30, 44);
  // the pull cord
  cord(
    [
      [-44.6, 27.6, 44],
      [-44.6, 25.4, 44],
      [-44.55, 24.4, 44],
    ],
    0.07,
    brass,
    5,
    4,
  );
  add(new T.SphereGeometry(0.22, 6, 5), brass, -44.55, 24.3, 44);
  return finish(Math.PI / 2);
}
