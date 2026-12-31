// Shapes: everything the models are built from. They all return a geometry,
// except loft(), which returns a mesh you can keep reshaping.
import * as T from 'three';
import { clamp, mix, vec } from './core.js';

export const add = (geometry, material, x, y, z, parent) => {
  const mesh = new T.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
};

/**
 * A box with round edges, w by h by d.
 * r: how round. puff: how far the edges sag below the middle, for cushions.
 * s: units per picture. fit: one whole picture per side. grain: run the picture along the long side.
 */
export function softBox(w, h, d, r = 0.3, { puff = 0, s = 8, fit = 0, grain = 0, off = 0 } = {}) {
  const S = [w, h, d],
    H_ = S.map((v) => v / 2),
    P = [],
    U_ = [],
    N = [],
    ix = [];
  r = Math.min(r, ...H_.map((v) => v * 0.98));
  const lat = (L) => {
    const a = [0, r * 0.3, r, L - r, L - r * 0.3, L];
    if (puff) a.push(L * 0.25, L * 0.5, L * 0.75);
    return [...new Set(a.map((v) => +v.toFixed(4)))].sort((p, q) => p - q);
  };
  for (let a = 0; a < 3; a++)
    for (const g of [1, -1]) {
      const u = (a + 1) % 3,
        v = (a + 2) % 3,
        A = lat(S[u]),
        B_ = lat(S[v]),
        base = P.length / 3;
      for (const j of B_)
        for (const i of A) {
          const p = [0, 0, 0],
            n = [0, 0, 0];
          p[a] = g * H_[a];
          p[u] = i - H_[u];
          p[v] = j - H_[v];
          const f = p.slice();
          let l = 0;
          const q = p.map((c, k) => clamp(c, r - H_[k], H_[k] - r));
          for (let k = 0; k < 3; k++) {
            n[k] = p[k] - q[k];
            l += n[k] * n[k];
          }
          l = Math.sqrt(l) || 1;
          for (let k = 0; k < 3; k++) {
            n[k] /= l;
            p[k] = q[k] + n[k] * r;
          }
          if (puff) {
            const e = p.map((c, k) => 1 - (f[k] / H_[k]) ** 2);
            for (let k = 0; k < 3; k++) p[k] *= 1 - (puff / H_[k]) * (1 - e[(k + 1) % 3] * e[(k + 2) % 3]);
          }
          P.push(...p);
          N.push(...n);
          let x, y;
          if (a === 0) {
            x = -f[2] * g;
            y = f[1];
          } else if (a === 1) {
            x = f[0];
            y = -f[2] * g;
          } else {
            x = f[0] * g;
            y = f[1];
          }
          const W_ = a === 0 ? d : w,
            Y = a === 1 ? d : h;
          if (fit) U_.push(x / W_ + 0.5, y / Y + 0.5);
          else {
            const t = grain && W_ > Y;
            U_.push((t ? y : x) / s + off, (t ? x : y) / s + off * 1.7);
          }
        }
      const m = A.length;
      for (let j = 0; j < B_.length - 1; j++)
        for (let i = 0; i < m - 1; i++) {
          const o = base + j * m + i;
          g > 0
            ? ix.push(o, o + 1, o + m, o + 1, o + m + 1, o + m)
            : ix.push(o, o + m, o + 1, o + 1, o + m, o + m + 1);
        }
    }
  const G = new T.BufferGeometry();
  G.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  G.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
  G.setAttribute('uv', new T.Float32BufferAttribute(U_, 2));
  G.setIndex(ix);
  if (puff) G.computeVertexNormals();
  return G;
}

/**
 * A skin made of rings. ring(i, center, side, up, width, above, below) places one ring, done() finishes it.
 * n rings of m corners each.
 */
export function loft(n, m, mt, p, vs = 5, us = 2) {
  const g = new T.BufferGeometry(),
    W_ = m + 1,
    P = new Float32Array(n * W_ * 3),
    N = new Float32Array(n * W_ * 3),
    uv = new Float32Array(n * W_ * 2),
    ix = [];
  for (let i = 0; i < n; i++)
    for (let k = 0; k < W_; k++) {
      uv[(i * W_ + k) * 2] = (k / m) * us;
      uv[(i * W_ + k) * 2 + 1] = (i / (n - 1)) * vs;
      if (i < n - 1 && k < m) {
        const a = i * W_ + k,
          b = a + W_;
        ix.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
  g.setAttribute('position', new T.BufferAttribute(P, 3));
  g.setAttribute('normal', new T.BufferAttribute(N, 3));
  g.setAttribute('uv', new T.BufferAttribute(uv, 2));
  g.setIndex(ix);
  const o = new T.Mesh(g, mt);
  o.frustumCulled = false;
  p.add(o);
  o.ring = (i, c, s, u, w, a, b, f) => {
    for (let k = 0; k < W_; k++) {
      const t = (k / m) * Math.PI * 2,
        sn = -Math.sin(t),
        cs = -Math.cos(t);
      let X = sn * w,
        Y = cs > 0 ? cs * a : cs * b;
      if (f) {
        const q = f(sn, cs, X, Y);
        X = q[0];
        Y = q[1];
      }
      const j = (i * W_ + k) * 3;
      P[j] = c.x + s.x * X + u.x * Y;
      P[j + 1] = c.y + s.y * X + u.y * Y;
      P[j + 2] = c.z + s.z * X + u.z * Y;
    }
  };
  o.done = () => {
    g.attributes.position.needsUpdate = true;
    g.computeVertexNormals();
    for (let i = 0; i < n; i++) {
      const a = i * W_ * 3,
        b = a + m * 3;
      for (let q = 0; q < 3; q++) N[a + q] = N[b + q] = (N[a + q] + N[b + q]) / 2;
    }
  };
  return o;
}

/**
 * Any surface: f(u, v) gives a point, u and v go from 0 to 1.
 */
export const surface = (n, m, f) => {
  const G = new T.PlaneGeometry(1, 1, n, m),
    P = G.attributes.position,
    u = G.attributes.uv;
  for (let i = 0; i < P.count; i++) P.setXYZ(i, ...f(u.getX(i), u.getY(i)));
  G.computeVertexNormals();
  return G;
};

/**
 * A surface that closes on itself. The seam gets one shared normal, or it shows as a line.
 */
export const ring = (n, m, f) => {
  const G = surface(n, m, f),
    N = G.attributes.normal,
    w = n + 1;
  for (let j = 0; j <= m; j++) {
    const a = j * w,
      b = a + n,
      v = vec(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize();
    N.setXYZ(a, v.x, v.y, v.z);
    N.setXYZ(b, v.x, v.y, v.z);
  }
  return G;
};

/**
 * Something turned on a lathe: [radius, height] from bottom to top.
 */
export const lathe = (K, n = 18) =>
  new T.LatheGeometry(
    K.map((k) => new T.Vector2(Math.max(0.001, k[0]), k[1])),
    n,
  );

/**
 * A tube through points that can get thinner: [x, y, z, radius].
 */
export const hose = (K, n = 14, m = 7, R = 0) => {
  const c = new T.CatmullRomCurve3(
      K.map((k) => vec(k[0], k[1], k[2])),
      false,
      'centripetal',
    ),
    F = c.computeFrenetFrames(n, false),
    pt = [];
  for (let i = 0; i <= n; i++) {
    const f = i / n,
      q = c.getUtoTmapping(f) * (K.length - 1),
      a = Math.min(K.length - 2, q | 0);
    pt.push([c.getPointAt(f), R || mix(K[a][3], K[a + 1][3], q - a)]);
  }
  return ring(m, n, (u, v) => {
    const i = Math.round(v * n),
      [p, r] = pt[i],
      e = u * Math.PI * 2,
      A = F.normals[i],
      B_ = F.binormals[i],
      s = Math.sin(e) * r,
      k = Math.cos(e) * r;
    return [p.x + A.x * k + B_.x * s, p.y + A.y * k + B_.y * s, p.z + A.z * k + B_.z * s];
  });
};

/**
 * A ball, or an egg with three sizes.
 */
export const ball = (a, b = a, c = a, n = 14) => {
  const G = new T.SphereGeometry(1, n, Math.max(6, (n * 0.7) | 0));
  G.scale(a, b, c);
  return G;
};

/**
 * A flat shape with round edges, d thick. pts is a list of points, or a function that draws on a Shape.
 */
export const slab = (pts, d = 0.1, o = {}) => {
  const S = new T.Shape();
  typeof pts === 'function' ? pts(S) : pts.forEach((p, i) => (i ? S.lineTo(...p) : S.moveTo(...p)));
  const b = o.b ?? Math.min(0.04, d * 0.4),
    G = new T.ExtrudeGeometry(S, {
      depth: Math.max(0.001, d - b * 2),
      bevelEnabled: b > 0,
      bevelSize: b,
      bevelThickness: b,
      bevelSegments: 2,
      curveSegments: o.q || 8,
    });
  G.computeBoundingBox();
  const X = G.boundingBox,
    P = G.attributes.position,
    u = G.attributes.uv,
    w = X.max.x - X.min.x,
    h = X.max.y - X.min.y;
  for (let i = 0; i < P.count; i++) u.setXY(i, (P.getX(i) - X.min.x) / w, (P.getY(i) - X.min.y) / h);
  G.translate(0, 0, b - d / 2);
  return G;
};

export const roundBox = (w, h, d, r = 0.1) => softBox(w, h, d, r, { fit: 1 });

export const disc = (r, h, n = 14) => new T.CylinderGeometry(r, r, h, n);

export const donut = (R, r, n = 18, m = 7) => new T.TorusGeometry(R, r, m, n);

/**
 * Flat faces instead of smooth ones, for cut glass and mirrors.
 */
export const facet = (G) => {
  const Q = G.index ? G.toNonIndexed() : G;
  Q.computeVertexNormals();
  return Q;
};

/**
 * A cut stone, in two parts.
 */
export const gem = (r, h, n = 6) => {
  const G = new T.CylinderGeometry(0.001, r, h * 0.62, n, 1),
    H_ = new T.CylinderGeometry(r, 0.001, h * 0.38, n, 1);
  G.translate(0, h * 0.69, 0);
  H_.translate(0, h * 0.19, 0);
  return [facet(G), facet(H_)];
};

/**
 * A leaf or petal: long, wide, how much it cups, how far it bends.
 */
export const petal = (l, w, cup = 0.1, bend = 0.2, tip = 0.6) =>
  surface(4, 6, (u, v) => {
    const s = (u - 0.5) * 2,
      k = Math.sin(Math.PI * Math.min(1, v ** tip * 0.93 + 0.07)) ** 0.7;
    return [((s * w) / 2) * k, v * l - bend * v * v * 0.3, s * s * cup * k - bend * v * v];
  });
