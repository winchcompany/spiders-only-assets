// Tools for furniture. A room thing is built where it stood in the room, in room
// units (a spider is about 4 long), and finish() moves it to the middle.
import * as T from 'three';
import { material } from './look.js';
import { softBox } from './shapes.js';
import { woodGrain, metalSheet, clay, darkGrain, velvet, white } from './textures.js';
import { mix, vec } from './core.js';

export const wood = (tint = '#ffffff', gloss = 0.12) => material(woodGrain, { tint, gloss });
export const plainPaint = (tint, glow = 0) => material(white, { tint, glow });
export const brass = material(metalSheet, { tint: '#f0c070', gloss: 0.9 });
export const chrome = material(metalSheet, { tint: '#cfd8da', gloss: 0.7 });
export const black = material(darkGrain, { tint: '#7a716c', gloss: 0.3 });
export const leafGreens = ['#5f9a4e', '#4a8248', '#86ac56'].map((tint) => material(velvet, { tint, two: true, glow: 0.12 }));
const terracotta = material(clay, { tint: '#c8744e' });
const soil = material(darkGrain, { tint: '#c0a080' });

// The outline of a turned furniture leg: [radius, height], both from 0 to 1.
const LEG = [
  [0.55, 0], [0.75, 0.03], [0.75, 0.08], [0.5, 0.13], [0.62, 0.3], [0.95, 0.6], [1, 0.72],
  [0.7, 0.78], [1, 0.82], [1, 0.87], [0.75, 0.9], [1.05, 0.93], [1.05, 1],
];

/** A set of tools that all put what they make into one group. */
export function workbench() {
  const group = new T.Group();
  let shift = 0;

  const add = (geometry, mat, x, y, z, parent = group) => {
    const mesh = new T.Mesh(geometry, mat);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  };

  /** A soft box between two corners. Each one starts at another spot of the picture. */
  const soft = (x0, y0, z0, x1, y1, z1, mat, o = {}) => {
    shift = (shift + 0.37) % 1;
    const box = softBox(x1 - x0, y1 - y0, z1 - z0, o.r ?? 0.3, { off: shift, ...o });
    return add(box, mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, o.parent);
  };

  /** Something turned on a lathe: [radius, height] from bottom to top. */
  const turned = (rows, mat, x, y, z, sides = 12, parent = group) => {
    const outline = rows.map(([r, h]) => new T.Vector2(Math.max(0.001, r), h));
    return add(new T.LatheGeometry(outline, sides), mat, x, y, z, parent);
  };

  const leg = (x, z, height, radius, mat) =>
    turned(LEG.map(([r, h]) => [r * radius, h * height]), mat, x, 0, z);

  /** A cord, pipe or wire through points. */
  const cord = (points, radius, mat, steps = 16, sides = 5, parent = group) => {
    const curve = new T.CatmullRomCurve3(points.map((p) => vec(...p)));
    return add(new T.TubeGeometry(curve, steps, radius, sides, false), mat, 0, 0, 0, parent);
  };

  /** Cloth, or any bent panel: f(a, b) gives a point, a and b go from 0 to 1. */
  const sheet = (n, m, f, mat, repeatX = 1, repeatY = 1, parent = group) => {
    const geometry = new T.PlaneGeometry(1, 1, n, m);
    const { position, uv } = geometry.attributes;
    for (let i = 0; i < position.count; i++) {
      const [a, b] = [uv.getX(i), uv.getY(i)];
      position.setXYZ(i, ...f(a, b));
      uv.setXY(i, a * repeatX, b * repeatY);
    }
    geometry.computeVertexNormals();
    return add(geometry, mat, 0, 0, 0, parent);
  };

  /** A leaf from its root to its tip, so wide, bending up by `arch` on the way. */
  const leaf = (root, tip, width, arch, mat) => {
    const [dx, dz] = [tip[0] - root[0], tip[2] - root[2]];
    const length = Math.hypot(dx, dz) || 1;
    const [sideX, sideZ] = [-dz / length, dx / length];
    const shape = (u, t) => {
      const w = Math.sin(Math.PI * Math.min(1, t * 0.94 + 0.05)) ** 0.75 * width * (1 - t * 0.25);
      const q = (u - 0.5) * 2;
      return [
        mix(root[0], tip[0], t) + sideX * q * w,
        mix(root[1], tip[1], t) + Math.sin(t * Math.PI) * arch + Math.abs(q) * 0.18 * width,
        mix(root[2], tip[2], t) + sideZ * q * w,
      ];
    };
    return sheet(4, 7, shape, mat, 0.6, 1.2);
  };

  const pot = (x, y, z, r, h) => {
    const rows = [
      [r * 0.68, 0], [r * 0.72, 0.1], [r * 0.92, h * 0.74], [r * 1.08, h * 0.76],
      [r * 1.1, h], [r * 0.92, h], [r * 0.9, h * 0.82], [0, h * 0.84],
    ];
    turned(rows, terracotta, x, y, z, 16);
    add(new T.CircleGeometry(r * 0.9, 14), soil, x, y + h * 0.88, z).rotation.x = -Math.PI / 2;
  };

  /** Stand it in the middle, on the floor. Give it a turn to face the camera. */
  const finish = (turn = 0) => {
    group.updateMatrixWorld(true);
    const box = new T.Box3().setFromObject(group);
    const middle = box.getCenter(vec());
    const model = new T.Group();
    model.add(group);
    group.position.set(-middle.x, -box.min.y, -middle.z);
    model.rotation.y = turn;
    const root = new T.Group();
    root.add(model);
    return root;
  };

  return { group, add, soft, turned, leg, cord, sheet, leaf, pot, finish };
}
