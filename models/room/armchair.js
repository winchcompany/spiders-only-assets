// An old velvet armchair. The cushions are soft boxes whose edges sag.
import * as T from 'three';
import { wood, workbench } from '../../lib/workbench.js';
import { material } from '../../lib/look.js';
import { velvet } from '../../lib/textures.js';

export const name = 'Armchair';

const cloth = material(velvet);
const worn = material(velvet, { tint: '#d2e6dc' });
const legs = wood('#8a6446', 0.3);

export function build() {
  const { add, soft, leg, finish } = workbench();
  // seat, cushion, back
  soft(26, 9, -53, 46, 16.6, -34.4, cloth, { r: 1 });
  soft(29.6, 15.4, -48.4, 42.4, 18.2, -33.8, worn, { r: 1.2, puff: 0.3 });
  soft(26, 15, -54, 46, 37, -48, cloth, { r: 2.6 });
  // buttons
  for (const [x, y] of [
    [32, 31.5],
    [36, 31.5],
    [40, 31.5],
    [34, 26.5],
    [38, 26.5],
    [32, 21.5],
    [36, 21.5],
    [40, 21.5],
  ])
    add(new T.SphereGeometry(0.42, 6, 4), worn, x, y, -48.05);
  // arms, with a round disc on the front of each
  for (const x of [26, 42]) {
    soft(x, 15, -49, x + 4, 26, -34, cloth, { r: 1.8 });
    const disc = add(new T.CylinderGeometry(1.4, 1.4, 0.3, 14), worn, x + 2, 23.8, -34);
    disc.rotation.x = Math.PI / 2;
  }
  for (const z of [-51.3, -35.7]) for (const x of [27.7, 44.3]) leg(x, z, 9.1, 1.05, legs);
  return finish();
}
