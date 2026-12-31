// Tools for things a spider wears.
// -z is the front. A hat's zero is the middle of the skull (HAT). Everything else
// uses the body's own numbers: eyes near z -1.4, the round back end near z 1.4.
import * as T from 'three';
import { clamp, keyAt, mix, pick, random, seeded, vec } from './core.js';
import { TORSO, boxiness, squircle } from '../models/spider/body.js';
import { material, smooth, texture } from './look.js';
import { add, ring } from './shapes.js';

/**
 * Where a hat sits: the middle of the skull.
 */
export const HAT = [0, 2, -0.8];

export const PI = Math.PI;

export const sin = Math.sin;

export const cos = Math.cos;

export const abs = Math.abs;

export const max = Math.max;

export const min = Math.min;

export const BALLS = [
  [0.42, 1.46, -1.44, 0.42],
  [0.93, 1.71, -1.25, 0.25],
  [1.03, 1.83, -0.72, 0.11],
  [0.93, 1.93, -0.3, 0.16],
];

/**
 * Is this point inside the body?
 */
export const inside = (x, y, z) => {
  if (z < -1.6 || z > 2.58) return false;
  const K = keyAt(TORSO, z),
    p = 2 / boxiness(z),
    d = y - K[1];
  return (abs(x) / K[2]) ** p + (abs(d) / (d > 0 ? K[3] : K[4])) ** p < 1;
};

/**
 * How high the skin is at x, z, eyes included. Hats and straps are laid on this, so nothing is placed by eye.
 */
export const skinTop = (x, z) => {
  let y = -9;
  x = abs(x);
  if (z > -1.6 && z < 2.58) {
    const K = keyAt(TORSO, z),
      p = boxiness(z),
      q = (x / K[2]) ** (2 / p);
    if (q < 1) y = K[1] + (1 - q) ** (p / 2) * K[3];
  }
  for (const b of BALLS) {
    const h = b[3] ** 2 - (x - b[0]) ** 2 - (z - b[2]) ** 2;
    if (h > 0) y = max(y, b[1] + Math.sqrt(h));
  }
  return y;
};

/**
 * A point around the body at z. a: 0 is on top, going right. off: how far above the skin.
 */
export const aroundBody = (z, a, off = 0) => {
  const K = keyAt(TORSO, z),
    p = boxiness(z),
    s = sin(a),
    c = cos(a),
    x = squircle(s, p) * K[2],
    y = squircle(c, p) * (c > 0 ? K[3] : K[4]),
    l = Math.hypot(x, y) || 1;
  return [x + (x / l) * off, K[1] + y + (y / l) * off, z];
};

/**
 * A point around the head at one height. a: 0 is the front.
 */
export const aroundHead = (a, y, off = 0) => {
  const s = sin(a),
    c = -cos(a);
  let lo = 0,
    hi = 1.6;
  for (let i = 0; i < 18; i++) {
    const m = (lo + hi) / 2;
    inside(s * m, y, -0.85 + c * m) ? (lo = m) : (hi = m);
  }
  return [s * (lo + off), y, -0.85 + c * (lo + off)];
};

/**
 * A point on the round back end. t: how far down from the top, a: the direction, 0 is toward the tail.
 */
export const onAbdomen = (t, a, off = 0) => [
  sin(t) * sin(a) * (1.06 + off),
  1.31 + cos(t) * (0.95 + off),
  1.45 + sin(t) * cos(a) * (1.08 + off),
];

/**
 * Wear: faded and dirty patches first, then grit and scuffs. Without it things look like new plastic.
 */
export const grain = (x, n, k = 1) => {
  for (let i = 0; i < 9; i++) {
    const a = random(0, n),
      b = random(0, n),
      r = random(n * 0.08, n * 0.26),
      g = x.createRadialGradient(a, b, 0, a, b, r);
    g.addColorStop(0, i % 3 ? '#1a100a3a' : '#fff4dc26');
    g.addColorStop(1, i % 3 ? '#1a100a00' : '#fff4dc00');
    x.fillStyle = g;
    x.fillRect(a - r, b - r, r * 2, r * 2);
  }
  for (let i = 0; i < n / 9; i++) {
    x.fillStyle = pick(['#140c0838', '#140c0822', '#fff0d038']);
    const h = Math.random() < 0.5;
    x.fillRect(random(0, n) | 0, random(0, n) | 0, h ? random(2, 5) | 0 : 1, h ? 1 : random(2, 5) | 0);
  }
  for (let i = 0; i < n * 5; i++) {
    x.fillStyle = pick(['#0003', '#0002', '#0004', '#ffffff22', '#ffffff14']);
    x.fillRect(random(0, n) | 0, random(0, n) | 0, 1, random(1, 1 + 3 * k) | 0);
  }
};

/**
 * The last pass over every picture: short strokes like fur, colors washed out, few shades.
 */
export const roughen = (x, X, Y, n, k) => {
  const I = x.getImageData(X, Y, n, n),
    d = I.data;
  for (let i = 0; i < n; i++) {
    let y = 0;
    while (y < n) {
      const l = (2 + Math.random() * 7) | 0,
        m = 1 + (Math.random() - 0.56) * 0.42 * k;
      for (let e = y; e < min(n, y + l); e++) {
        const q = (e * n + i) * 4,
          g = d[q] * 0.3 + d[q + 1] * 0.55 + d[q + 2] * 0.15;
        for (let c = 0; c < 3; c++) d[q + c] = Math.round(((g + (d[q + c] - g) * (1 - 0.2 * k)) * m) / 9) * 9;
      }
      y += l;
    }
  }
  x.putImageData(I, X, Y);
};

/**
 * A paint in one color. s: shine, g: glow, r: rim light, t: see-through.
 */
export const plain = (c, o = {}) => ({
  k: c + JSON.stringify(o),
  n: 64,
  ...o,
  f: (x, n) => {
    x.fillStyle = c;
    x.fillRect(0, 0, n, n);
    const g = x.createLinearGradient(0, 0, 0, n);
    g.addColorStop(0, '#ffffff22');
    g.addColorStop(0.45, '#ffffff00');
    g.addColorStop(1, '#00000055');
    if (!o.flat) {
      x.fillStyle = g;
      x.fillRect(0, 0, n, n);
    }
    if (!o.clean) grain(x, n);
  },
});

/**
 * A paint you draw yourself on n by n pixels.
 */
export const painted = (k, f, o = {}) => ({
  k,
  n: 64,
  ...o,
  f: (x, n) => {
    f(x, n);
    if (!o.clean) grain(x, n);
  },
});

/**
 * Stripes from the bottom up: [color, where it ends].
 */
export const banded = (k, L, o) =>
  painted(
    k,
    (x, n) => {
      let y = n;
      for (const [c, e] of L) {
        const q = n * (1 - e);
        x.fillStyle = c;
        x.fillRect(0, q, n, y - q + 1);
        y = q;
      }
    },
    o,
  );

export const drawDot = (x, a, b, r, c) => {
  x.fillStyle = c;
  x.beginPath();
  x.arc(a, b, r, 0, 7);
  x.fill();
};

export const drawStar = (x, a, b, r, c, n = 5, q = 0.42) => {
  x.fillStyle = c;
  x.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const t = (i * PI) / n - PI / 2,
      R = i % 2 ? r * q : r;
    x.lineTo(a + cos(t) * R, b + sin(t) * R);
  }
  x.fill();
};

export const GOLD = plain('#b98528', { s: 0.8, g: 0.08 });

export const BRASS = plain('#8f7038', { s: 0.6 });

export const STEEL = plain('#878c8e', { s: 0.7 });

export const SILVER = plain('#9aa6b4', { s: 0.9, g: 0.06 });

export const INKY = plain('#131116', { s: 0.6 });

export const CREAM = plain('#d2c6a8');

export const LEATHER = plain('#6a4128', { s: 0.2 });

export const DARK = plain('#1c1a20');

export const SOOT = plain('#201d22', { r: 0.35 });

export const DULL = plain('#7d7f80', { s: 0.8 });

/**
 * Old lace: a net with flowers in it and a scalloped edge. moths: how many holes they ate.
 */
export const lace = (k, c, moths) =>
  painted(
    k,
    (x, n) => {
      x.strokeStyle = c;
      x.lineWidth = 1.3;
      for (let i = -n; i < n * 2; i += 9) {
        x.beginPath();
        x.moveTo(i, 0);
        x.lineTo(i + n, n);
        x.moveTo(i + n, 0);
        x.lineTo(i, n);
        x.stroke();
      }
      for (let i = 0; i < 9; i++) {
        const a = (i * 47 + 11) % n,
          b = 8 + ((i * 31) % (n - 36));
        for (let e = 0; e < 5; e++) {
          const t = e * 1.257;
          drawDot(x, a + cos(t) * 5.5, b + sin(t) * 5.5, 4, c);
        }
      }
      for (let i = 0; i < 8; i++) {
        drawDot(x, i * 16 + 8, n - 9, 9, c);
        x.save();
        x.globalCompositeOperation = 'destination-out';
        drawDot(x, i * 16 + 8, n - 9, 3.4, '#000');
        x.restore();
      }
      x.fillStyle = c;
      x.fillRect(0, n - 19, n, 4);
      x.fillRect(0, 0, n, 4);
      x.save();
      x.globalCompositeOperation = 'destination-out';
      for (let i = 0; i < moths; i++) {
        const a = random(0, n),
          b = random(n * 0.2, n);
        for (let e = 0; e < 4; e++) drawDot(x, a + random(-7, 7), b + random(-7, 7), random(3, 9), '#000');
      }
      x.restore();
    },
    { n: 128, hole: 1, clean: 1, r: 0.4 },
  );

/**
 * Put a shape in a group: shape, paint, where, turned, scaled.
 */
export const place = (g, G, p, at = [0, 0, 0], rot, sc) => {
  const o = new T.Mesh(G);
  o.p = p;
  o.position.set(...at);
  if (rot) o.rotation.set(...rot);
  if (sc) typeof sc === 'number' ? o.scale.setScalar(sc) : o.scale.set(...sc);
  g.add(o);
  return o;
};

/**
 * A part that moves on its own. sew() leaves it separate.
 */
export const moving = (g, at = [0, 0, 0], rot) => {
  const q = new T.Group();
  q.live = true;
  q.position.set(...at);
  if (rot) q.rotation.set(...rot);
  g.add(q);
  return q;
};

/**
 * A part that only groups things.
 */
export const fixed = (g, at = [0, 0, 0], rot, sc) => {
  const q = new T.Group();
  q.position.set(...at);
  if (rot) q.rotation.set(...rot);
  if (sc) q.scale.setScalar(sc);
  g.add(q);
  return q;
};

/**
 * A hand’s width of crooked, the same for parts that touch.
 */
export const CROOKED = 0.018;

/**
 * Join all the parts of a piece. A hat can have a hundred shapes, but it ends up as one or two meshes with one shared picture, so it is cheap to draw and its layers never flicker.
 */
export function sew(g) {
  g.updateMatrixWorld(true);
  const M = [],
    kinds = new Map();
  g.traverse((o) => {
    if (!o.isMesh || !o.p) return;
    let q = o.parent;
    while (q !== g && !q.live) q = q.parent;
    const p = o.p,
      k = [p.g || 0, p.s || 0, p.r ?? 0.2, p.t || 0, p.hole ? 1 : 0].join();
    if (!kinds.has(k)) kinds.set(k, { p, cells: new Map(), mat: null });
    kinds.get(k).cells.set(p.k, p);
    M.push([o, q, k]);
  });
  for (const K of kinds.values()) {
    const L = [...K.cells.values()].sort((a, b) => b.n - a.n),
      need_ = L.reduce((s, p) => s + (p.n / 64) ** 2, 0);
    let N = 1;
    while (N * N < need_ || N < L[0].n / 64) N *= 2;
    const used = new Set();
    K.at = new Map();
    const t = texture(N * 64, N * 64, (x) => {
      for (const p of L) {
        const w = p.n / 64;
        let X = 0,
          Y = 0;
        find: for (Y = 0; Y < N; Y += w) for (X = 0; X < N; X += w) if (!used.has(X + ',' + Y)) break find;
        for (let i = 0; i < w; i++) for (let j = 0; j < w; j++) used.add(X + i + ',' + (Y + j));
        x.save();
        x.beginPath();
        x.rect(X * 64, Y * 64, p.n, p.n);
        x.clip();
        x.translate(X * 64, Y * 64);
        p.f(x, p.n);
        x.restore();
        if (!p.flat) roughen(x, X * 64, Y * 64, p.n, p.clean ? 0.35 : 1);
        K.at.set(p.k, [X / N, 1 - (Y + w) / N, w / N]);
      }
    });
    if (!K.p.hole) smooth(t);
    K.mat = material(t, {
      glow: K.p.g || 0.1,
      gloss: (K.p.s || 0) * 0.45,
      rim: (K.p.r ?? 0.2) * 0.7,
      thin: K.p.t || 0,
      two: 1,
      still: 1,
    });
  }
  const by = new Map();
  for (const [o, q, k] of M) {
    const e = by.get(q) || by.set(q, new Map()).get(q);
    (e.get(k) || e.set(k, []).get(k)).push(o);
  }
  const m4 = new T.Matrix4(),
    n3 = new T.Matrix3(),
    v = vec();
  for (const [q, e] of by)
    for (const [k, L] of e) {
      const K = kinds.get(k),
        P = [],
        N = [],
        U_ = [],
        ix = [],
        inv = m4.copy(q.matrixWorld).invert().clone();
      for (const o of L) {
        const G = o.geometry,
          p = G.attributes.position,
          n = G.attributes.normal,
          u = G.attributes.uv,
          b = P.length / 3,
          [cx, cy, cw] = K.at.get(o.p.k);
        m4.multiplyMatrices(inv, o.matrixWorld);
        n3.getNormalMatrix(m4);
        for (let i = 0; i < p.count; i++) {
          v.fromBufferAttribute(p, i).applyMatrix4(m4);
          const X = v.x * 3.1,
            Y = v.y * 3.7,
            Z = v.z * 3.3;
          P.push(
            v.x + CROOKED * sin(Y + Z * 1.7 + 1),
            v.y + CROOKED * sin(X * 1.3 - Z + 2),
            v.z + CROOKED * sin(X + Y * 1.4),
          );
          v.fromBufferAttribute(n, i).applyMatrix3(n3).normalize();
          N.push(v.x, v.y, v.z);
          U_.push(
            cx + cw * (0.015 + 0.97 * clamp(u.getX(i), 0, 1)),
            cy + cw * (0.015 + 0.97 * clamp(u.getY(i), 0, 1)),
          );
        }
        const I = G.index,
          c = I ? I.count : p.count;
        for (let i = 0; i < c; i++) ix.push(b + (I ? I.getX(i) : i));
        o.parent.remove(o);
        G.dispose();
      }
      const G = new T.BufferGeometry();
      G.setAttribute('position', new T.Float32BufferAttribute(P, 3));
      G.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
      G.setAttribute('uv', new T.Float32BufferAttribute(U_, 2));
      G.setIndex(ix);
      add(G, K.mat, 0, 0, 0, q);
    }
}

/**
 * Wraps a builder: same dice every time, then sewn together.
 */
export const piece = (seed, f) => () => {
  const g = new T.Group();
  seeded(seed, () => {
    f(g);
    sew(g);
  });
  return g;
};

export const RX = 0.86;

export const RZ = 0.72;

/**
 * How high the head is under a hat, in the hat’s own numbers.
 */
export const headTop = (x, z) => skinTop(x, z + HAT[2]) - HAT[1];

export const restOnHead = (p) => {
  const h = headTop(p[0], p[2]);
  return min(p[1], h < -1 ? p[1] - 0.1 : max(p[2] < -0.4 ? 0 : -0.3, h) - 0.06);
};

/**
 * Lean a point back (l) and sideways (r).
 */
export const tilt = (p, l = 0, r = 0) => {
  let [x, y, z] = p;
  [y, z] = [y * cos(l) - z * sin(l), y * sin(l) + z * cos(l)];
  [x, y] = [x * cos(r) - y * sin(r), x * sin(r) + y * cos(r)];
  return [x, y, z];
};

/**
 * The wall of a hat from the bottom up: [width, height]. The bottom edge follows the head, so there is never a gap under it.
 */
export const hatWall = (K, o = {}) => {
  const m = K.length - 1,
    rx = o.rx || RX,
    rz = o.rz || RZ;
  return ring(o.n || 24, m, (u, v) => {
    const a = u * PI * 2,
      i = Math.round(v * m),
      [w, y] = K[i];
    let p = [sin(a) * rx * w, y, -cos(a) * rz * w];
    if (o.f) p = o.f(p, a, v, i);
    p = tilt(p, o.lean, o.roll);
    if (!i && !o.free) p[1] = restOnHead(p);
    return p;
  });
};

/**
 * A brim, R times as wide as the head. f(angle, 0..1) is how much it goes up there. It is never lower than the head.
 */
export const brim = (R, f, o = {}) => {
  const rx = o.rx || RX,
    rz = o.rz || RZ;
  return [0, 1].map((k) =>
    ring(o.n || 32, o.m || 5, (u, v) => {
      const a = u * PI * 2,
        w = mix(0.94, typeof R === 'function' ? R(a) : R, v);
      let p = [sin(a) * rx * w, (o.y ?? 0.16) + f(a, v), -cos(a) * rz * w];
      if (o.f) p = o.f(p, a, v);
      p = tilt(p, o.lean, o.roll);
      p[1] = max(p[1], headTop(p[0], p[2]) + 0.05);
      if (k) p[1] -= (o.d || 0.06) * (1 - v * 0.9);
      return p;
    }),
  );
};

export const putOn = (g, L, p) => (Array.isArray(L) ? L : [L]).forEach((G) => place(g, G, p));

/**
 * A belt all the way around the body.
 */
export const belt = (g, z, w, p, off = 0.07) => {
  place(
    g,
    ring(36, 1, (u, v) => aroundBody(z + (v - 0.5) * w, u * PI * 2, off)),
    p,
  );
  place(
    g,
    ring(36, 1, (u, v) => aroundBody(z + (v - 0.5) * w, u * PI * 2, off - 0.05)),
    p,
  );
};

export function dress(spider, item, slot) {
  item.position.set(...(slot === 'hat' ? HAT : [0, 0, 0]));
  spider.body.add(item);
  if (slot === 'hat') spider.body.bristles.visible = false;
}
