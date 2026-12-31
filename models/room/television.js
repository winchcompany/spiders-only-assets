// A television nobody turned off, on its sideboard.
import * as T from 'three';
import { wood, brass, chrome, black, workbench } from '../../lib/workbench.js';
import { material } from '../../lib/look.js';
import { tvStatic } from '../../lib/textures.js';

export const name = 'Television';

const pale = wood('#c8a888');
const dark = wood('#a8845f');
const cabinet = wood('#8d6a4c', 0.35);

export function build() {
  const { add, soft, turned, leg, finish } = workbench();
  // the sideboard, four drawers with brass knobs
  soft(39.6, 17.8, -8, 54, 19, 36, pale, { r: 0.35, grain: 1 });
  soft(40.5, 9, -7.4, 54, 18, 35.4, dark, { r: 0.2, grain: 1 });
  for (let i = 0; i < 4; i++) {
    const z = -6.6 + i * 10.6;
    soft(39.9, 10, z, 40.8, 17.3, z + 9.4, pale, { r: 0.22, grain: 1 });
    soft(39.65, 11.1, z + 1.1, 40.3, 16.2, z + 8.3, dark, { r: 0.2, grain: 1 });
    const knob = turned(
      [
        [0.3, 0],
        [0.3, 0.35],
        [0.75, 0.6],
        [0.8, 0.9],
        [0.45, 1.1],
        [0, 1.12],
      ],
      brass,
      39.75,
      13.7,
      z + 4.7,
      10,
    );
    knob.rotation.z = Math.PI / 2;
  }
  for (const z of [-6.2, 34.2]) for (const x of [41.7, 52.5]) leg(x, z, 9.1, 1, dark);
  // the set, and the frame around its screen
  soft(43.2, 20, 8, 54, 37, 32, cabinet, { r: 1, grain: 1 });
  soft(45, 18.9, 10, 52.6, 20.2, 30, black, { r: 0.2 });
  for (const [z0, y0, z1, y1] of [
    [8.5, 35.5, 31.6, 36.7],
    [8.5, 20.6, 31.6, 22.3],
    [8.5, 22, 9.5, 36],
    [27.8, 22, 31.6, 36],
  ])
    soft(42.55, y0, z0, 43.6, y1, z1, black, { r: 0.3 });
  const picture = material(tvStatic[0], { glow: 0.9 });
  const screen = add(new T.PlaneGeometry(18.6, 13.4), picture, 42.9, 28.9, 18.6);
  screen.rotation.y = -Math.PI / 2;
  // two dials and the speaker
  for (const y of [33.4, 29.8]) {
    const dial = add(new T.CylinderGeometry(1.15, 1.3, 0.6, 14), chrome, 42.4, y, 29.8);
    dial.rotation.z = Math.PI / 2;
    soft(41.7, y - 1, 29.55, 42.4, y + 1, 30.05, black, { r: 0.1 });
  }
  for (let i = 0; i < 5; i++) soft(42.4, 23.2 + i * 0.8, 28.6, 42.7, 23.5 + i * 0.8, 31, chrome, { r: 0.1 });
  // rabbit ears
  turned(
    [
      [1.6, 0],
      [1.5, 0.5],
      [0.6, 1],
      [0, 1.1],
    ],
    black,
    48,
    37,
    20,
  );
  for (const side of [-1, 1]) {
    const rod = add(new T.CylinderGeometry(0.08, 0.14, 8, 5), chrome, 48, 41, 20 + side * 2.7);
    rod.rotation.x = side * 0.62;
    add(new T.SphereGeometry(0.24, 6, 5), chrome, 48, 44.3, 20 + side * 5.05);
  }
  const model = finish(Math.PI / 2);
  // three frames of static, shown one after another
  model.animate = (t) => (picture.uniforms.map.value = tvStatic[Math.floor(t / 70) % 3]);
  return model;
}
