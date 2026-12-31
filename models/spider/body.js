// The shape of the body, as numbers. Everything else asks this file:
// the fur, the eyes, the markings, and every hat.
import { keyAt, mix } from '../../lib/core.js';

/**
 * The body from face to tail: [z, middle height, half width, height above, depth below].
 */
export const TORSO = [
  [-1.6, 1.3, 0.0005, 0.0005, 0.0005],
  [-1.59, 1.32, 0.52, 0.46, 0.4],
  [-1.5, 1.35, 0.8, 0.7, 0.53],
  [-1.25, 1.36, 1, 0.79, 0.61],
  [-0.85, 1.36, 1.1, 0.82, 0.64],
  [-0.45, 1.33, 1.05, 0.78, 0.62],
  [-0.1, 1.28, 0.86, 0.6, 0.54],
  [0.16, 1.2, 0.54, 0.38, 0.4],
  [0.33, 1.18, 0.33, 0.26, 0.27],
  [0.5, 1.2, 0.46, 0.4, 0.38],
  [0.75, 1.26, 0.78, 0.7, 0.62],
  [1.15, 1.31, 1.01, 0.9, 0.8],
  [1.6, 1.31, 1.05, 0.94, 0.84],
  [2, 1.28, 0.88, 0.78, 0.72],
  [2.34, 1.2, 0.54, 0.48, 0.46],
  [2.54, 1.13, 0.2, 0.2, 0.2],
  [2.58, 1.12, 0.0005, 0.0005, 0.0005],
];

/**
 * The four eyes in front, one side: [x, y, z, radius].
 */
export const EYES = [
  [0.42, 1.46, -1.44, 0.4],
  [0.93, 1.71, -1.25, 0.235],
];

export const RINGS = 44;

export const SIDES = 20;

export const zAt = (k) =>
  k < 0.24 ? -1.6 + 0.1 * (k / 0.24) ** 2 : -1.5 + 4.08 * Math.sin((((k - 0.24) / 0.76) * Math.PI) / 2);

/**
 * How square the body is at z. The head is a soft box, the back end is round.
 */
export const boxiness = (z) => (z < -0.2 ? 0.62 : z < 0.2 ? mix(0.62, 1, (z + 0.2) / 0.4) : 1);

export const squircle = (v, p) => Math.sign(v) * Math.abs(v) ** p;

/**
 * A point on the skin. k: 0 at the face to 1 at the tail, a: the angle, 0 underneath and pi on top.
 */
export const skinAt = (k, a) => {
  const K = keyAt(TORSO, zAt(k)),
    p = boxiness(K[0]),
    sn = -Math.sin(a),
    cs = -Math.cos(a);
  return [squircle(sn, p) * K[2], K[1] + squircle(cs, p) * (cs > 0 ? K[3] : K[4]), K[0], cs];
};
