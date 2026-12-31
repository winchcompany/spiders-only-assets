// A jumping spider. Big round eyes, stubby legs, a heart on the back if you like.
import * as T from 'three';
import { keyAt, mix, mixHex, random, seeded, vec } from '../../lib/core.js';
import { add, loft } from '../../lib/shapes.js';
import { material, texture } from '../../lib/look.js';
import { eyePaint, fangPaint, feelerFur, jawFur, legFur, lidFur, pelt } from './fur.js';
import { EYES, RINGS, SIDES, TORSO, boxiness, skinAt, squircle, zAt } from './body.js';
import { darkGrain } from '../../lib/textures.js';

/**
 * A leg or feeler along a path in its own flat plane: [out, up, thickness], with hair on it.
 */
function limb(K, n, m, M, p, q, fwd, hair) {
  const HP = [],
    HU = [];
  const c = new T.CatmullRomCurve3(
      K.map((a) => (fwd ? vec(a[3] || 0, a[1], -a[0]) : vec(q * a[0], a[1], 0))),
      false,
      'centripetal',
    ),
    o = loft(n, m, M, p, 1, 1),
    A = vec(),
    D = vec(),
    S = vec(),
    N = vec(),
    side = fwd ? vec(1, 0, 0) : vec(0, 0, 1);
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1),
      f = k * (K.length - 1),
      a = Math.min(K.length - 2, Math.floor(f)),
      e = f - a,
      r = mix(K[a][2], K[a + 1][2], e * e * (3 - 2 * e)) * (k > 0.999 ? 0.05 : 1);
    c.getPoint(k, A);
    c.getTangent(Math.min(0.999, Math.max(0.001, k)), D);
    S.copy(side).addScaledVector(D, -side.dot(D)).normalize();
    N.crossVectors(D, S);
    o.ring(i, A, S, N, r, r, r);

    if (hair && k > hair[0] && k < 0.88)
      for (let j = 0; j < hair[1]; j++) {
        const t = random(0, 6.28),
          bris = hair[3] && Math.random() < hair[3],
          w = (bris ? 0.016 : 0.024) * (hair[4] || 1),
          l = bris ? random(0.2, 0.34) : random(0.6, 1.1) * hair[2],
          cs = Math.cos(t),
          sn = Math.sin(t),
          O = vec().addScaledVector(S, cs).addScaledVector(N, sn),
          T_ = vec().addScaledVector(S, -sn).addScaledVector(N, cs),
          b0 = A.clone().addScaledVector(O, r * 0.86),
          tip = A.clone()
            .addScaledVector(O, r + l * 0.62)
            .addScaledVector(D, l * 0.8),
          v = bris ? 0.98 : k;
        for (const Q of [b0.clone().addScaledVector(T_, w), tip, b0.clone().addScaledVector(T_, -w)])
          (HP.push(Q.x, Q.y, Q.z), HU.push(t / 6.28, v));
      }
  }
  o.done();
  o.frustumCulled = true;
  o.geometry.computeBoundingSphere();
  if (HP.length) {
    const G = new T.BufferGeometry();
    G.setAttribute('position', new T.Float32BufferAttribute(HP, 3));
    G.setAttribute('uv', new T.Float32BufferAttribute(HU, 2));
    G.computeVertexNormals();
    add(G, M, 0, 0, 0, p);
  }
  return o;
}

const HIP_X = [1.08, 0.95, 0.95, 0.765];

const HIP_Z = [-0.85, -0.5, -0.02, 0.16];

const SPLAY = [0.3, 0.03, -0.22, -1.02];

/**
 * The whole spider. One skin from face to tail, eight legs of one skin each, so there are no separate balls poking through each other.
 * Returns a group. root.body has legs, palps and eyes, root.paint() changes the colors without moving a hair.
 */
export function buildSpider({
  color = '#c4502e',
  second = '#e8d9ba',
  marking = 0,
  legwear = 0,
  eyes = 0,
  iris = '',
  mouth = '#2fb8a0',
} = {}) {
  const root = new T.Group(),
    g = new T.Group();
  root.add(g);
  const k = color,
    c2 = second,
    m = material(
      seeded(11, () => pelt(k, c2, marking)),
      { glow: 0.08, rim: 0.22, two: 1 },
    ),
    lg = material(
      seeded(12, () => legFur(k, c2)),
      { glow: 0.09, rim: 0.22, two: 1 },
    ),
    pf = material(
      seeded(13, () => feelerFur(k, c2)),
      { glow: 0.1, rim: 0.2, two: 1 },
    ),
    lid = material(
      seeded(14, () => lidFur(k)),
      { glow: 0.05, rim: 0.3, two: 1 },
    ),
    eye = material(eyePaint(0), { glow: 0.5 }),
    scowl = new T.Group(),
    sleepy = new T.Group(),
    teal = material(
      seeded(17, () => jawFur()),
      { glow: 0.12, rim: 0.2, two: 1 },
    ),
    fang = material(
      seeded(18, () => fangPaint()),
      { glow: 0.08 },
    );
  const o = loft(RINGS, SIDES, m, g, 1, 1),
    X = vec(1, 0, 0),
    Y = vec(0, 1, 0);
  for (let i = 0; i < RINGS; i++) {
    const K = keyAt(TORSO, zAt(i / (RINGS - 1))),
      p = boxiness(K[0]);
    o.ring(i, vec(0, K[1], K[0]), X, Y, K[2], K[3], K[4], (sn, cs) => [
      squircle(sn, p) * K[2],
      squircle(cs, p) * (cs > 0 ? K[3] : K[4]),
    ]);
  }
  o.done();
  o.frustumCulled = true;
  o.geometry.computeBoundingSphere();

  {
    const P = [],
      U_ = [];
    seeded(5, () => {
      for (let i = 0; i < 1150; i++) {
        const k = random(0.13, 0.95),
          a = random(0.7, 5.6),
          b = skinAt(k, a);
        if ((b[2] > -0.05 && b[2] < 0.62) || b[2] < -1 || (b[2] < 0.3 && b[3] < 0.05)) continue;
        const l = random(0.09, 0.2),
          q = skinAt(k, a + 0.03),
          w = skinAt(k, a - 0.03),
          h = vec(b[0] * 1.1, (b[1] - 1.28) * 1.15, 0).normalize(),
          t = [b[0] + h.x * l * 0.75, b[1] + h.y * l * 0.75, b[2] + l * 0.8],
          inn = (v) => [v[0] * 0.97, 1.28 + (v[1] - 1.28) * 0.97, v[2]];
        P.push(...inn(q), ...t, ...inn(w));
        const u = a / (Math.PI * 2);
        U_.push(u, k, u, k, u, k);
      }
    });
    const G = new T.BufferGeometry();
    G.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    G.setAttribute('uv', new T.Float32BufferAttribute(U_, 2));
    G.computeVertexNormals();
    add(G, m, 0, 0, 0, g);
  }

  const ballEye = (x, y, z, r, turn_) => {
    const G = new T.SphereGeometry(1, 16, 12),
      p = G.attributes.position,
      u = G.attributes.uv;
    for (let i = 0; i < p.count; i++) u.setXY(i, 0.5 - p.getX(i) * 0.5, 0.5 + p.getY(i) * 0.5);
    const e = add(G, eye, x, y, z, g);
    e.scale.set(r, r, r * 0.9);
    e.rotation.y = turn_;
    const w = new T.Group();
    w.position.copy(e.position);
    e.position.set(0, 0, 0);
    g.add(w);
    w.add(e);
    return w;
  };
  g.add(scowl, sleepy);
  g.eyes = [];
  g.bristles = new T.Group();
  g.add(g.bristles);
  for (const q of [-1, 1]) {
    for (const [i, e] of EYES.entries()) {
      const t = q * (i ? -0.42 : -0.07);
      g.eyes.push(ballEye(q * e[0], e[1], e[2], e[3], t));

      {
        const L = add(
          new T.SphereGeometry(e[3] * 1.1, 18, 8, 0, Math.PI * 2, 0, Math.PI * (i ? 0.4 : 0.42)),
          lid,
          q * e[0],
          e[1],
          e[2] + e[3] * 0.03,
          scowl,
        );
        L.rotation.set(i ? 0.05 : 0.1, t, q * (i ? 0.3 : 0.5), 'YXZ');

        const U_ = add(
          new T.SphereGeometry(e[3] * 1.07, 16, 5, 0, Math.PI * 2, Math.PI * 0.74, Math.PI * 0.26),
          lid,
          q * e[0],
          e[1],
          e[2],
          scowl,
        );
        U_.rotation.set(0.12, t, q * -0.12, 'YXZ');
        if (!i) {
          const a = vec(q * 0.1, 1.56, -1.87),
            b = vec(q * 0.86, 2, -1.56),
            o = add(
              new T.CylinderGeometry(0.07, 0.13, a.distanceTo(b), 7),
              lid,
              (a.x + b.x) / 2,
              (a.y + b.y) / 2,
              (a.z + b.z) / 2,
              scowl,
            );
          o.quaternion.setFromUnitVectors(vec(0, 1, 0), b.clone().sub(a).normalize());
        }
        const P = [];
        seeded(40 + i, () => {
          for (let n = 0; n < (i ? 16 : 34); n++) {
            const a = random(-1.5, 1.5),
              R1 = e[3] * 1.06,
              l = random(0.08, 0.2) * (i ? 0.7 : 1),
              tl = q * (i ? 0.3 : 0.55),
              x0 = Math.sin(a) * R1 * 0.93,
              y0 = e[3] * (i ? 0.5 : 0.62) + random(-0.02, 0.1) + x0 * tl,
              z0 = -Math.cos(a) * R1 * 0.86,
              b = [q * e[0] + x0, e[1] + y0, e[2] + z0],
              w = 0.013;
            P.push(
              b[0] - w,
              b[1],
              b[2],
              b[0] + Math.sin(a) * l * 0.8,
              b[1] + l * 0.5,
              b[2] - Math.cos(a) * l * 0.5,
              b[0] + w,
              b[1],
              b[2],
            );
          }
        });
        const G = new T.BufferGeometry();
        G.setAttribute('position', new T.Float32BufferAttribute(P, 3));
        G.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array((P.length / 3) * 2).fill(0.5), 2));
        G.computeVertexNormals();
        add(G, lid, 0, 0, 0, scowl);
      }

      {
        const L = add(
          new T.SphereGeometry(e[3] * 1.09, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.5),
          lid,
          q * e[0],
          e[1],
          e[2],
          sleepy,
        );
        L.rotation.set(-0.05, t, 0, 'YXZ');
      }
    }
    for (const [x, y, z, r_] of [
      [1.03, 1.83, -0.72, 0.1],
      [0.93, 1.93, -0.3, 0.15],
    ])
      add(
        new T.SphereGeometry(r_, 9, 7),
        material(darkGrain, { tint: '#4a4040', gloss: 0.8 }),
        q * x,
        y,
        z,
        g,
      );

    {
      const j = new T.Group(),
        f = new T.Group();
      j.position.set(q * 0.2, 0.9, -1.42);
      j.rotation.z = q * 1.12;
      f.position.set(q * 0.2, 0.82, -1.5);
      g.add(j, f);
      seeded(9, () =>
        limb(
          [
            [-0.02, 0.16, 0.1],
            [0.05, 0.04, 0.14],
            [0.07, -0.12, 0.14],
            [0.04, -0.27, 0.1],
            [0, -0.36, 0.04],
          ],
          12,
          9,
          teal,
          j,
          q,
          1,
          [0.05, 14, 0.15, 0],
        ),
      );
      limb(
        [
          [0, 0.04, 0.058],
          [0.05, -0.11, 0.056],
          [0.06, -0.25, 0.041, -q * 0.015],
          [0.04, -0.35, 0.022, -q * 0.035],
          [0.01, -0.42, 0.004, -q * 0.06],
        ],
        11,
        7,
        fang,
        f,
        q,
        1,
      );
    }
  }

  seeded(6, () => {
    const P = [];
    for (let i = 0; i < 22; i++) {
      const x = random(-0.8, 0.8),
        z = random(-1.4, -0.2),
        y = 2.02 - Math.abs(x) * 0.1,
        l = random(0.26, 0.46),
        a = random(0, 6.28),
        w = 0.03,
        t = [x + x * 0.28, y + l, z + random(-0.16, 0.1)];
      P.push(
        x + Math.cos(a) * w,
        y,
        z + Math.sin(a) * w,
        ...t,
        x - Math.cos(a) * w,
        y,
        z - Math.sin(a) * w,
        x - Math.sin(a) * w,
        y,
        z + Math.cos(a) * w,
        ...t,
        x + Math.sin(a) * w,
        y,
        z - Math.cos(a) * w,
      );
    }
    const G = new T.BufferGeometry();
    G.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    G.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array((P.length / 3) * 2), 2));
    G.computeVertexNormals();
    add(
      G,
      material(
        texture(2, 2, (x) => {
          x.fillStyle = '#17110f';
          x.fillRect(0, 0, 2, 2);
        }),
        { two: 1, rim: 0.2 },
      ),
      0,
      0,
      0,
      g.bristles,
    );
  });
  g.palps = [-1, 1].map((q) => {
    const p = new T.Group();
    p.position.set(q * 0.64, 0.92, -1.36);
    g.add(p);
    seeded(8, () =>
      limb(
        [
          [0, 0.04, 0.12],
          [0.2, 0.02, 0.17, q * 0.02],
          [0.42, -0.14, 0.2, 0],
          [0.5, -0.38, 0.2, q * -0.03],
          [0.45, -0.58, 0.14, q * -0.05],
          [0.42, -0.68, 0.08, q * -0.05],
        ],
        13,
        8,
        pf,
        p,
        q,
        1,
        [0.12, 13, 0.17, 0],
      ),
    );
    return p;
  });
  g.legs = [];
  for (let i = 0; i < 8; i++) {
    const q = i < 4 ? -1 : 1,
      n = i % 4,
      h = new T.Group(),
      f = n ? 1 : 1.12,
      l = [1.14, 1, 1, 1.14][n];
    h.position.set(q * HIP_X[n], 0.76, HIP_Z[n]);
    h.base = q * SPLAY[n];
    h.rotation.y = h.base;
    g.add(h);
    seeded(20 + n, () =>
      limb(
        [
          [-0.52, 0.26, 0.14],
          [-0.05, 0.18, 0.17],
          [0.3 * l, 0.52, 0.185 * f],
          [0.6 * l, 0.78, 0.18 * f],
          [0.84 * l, 0.72, 0.175 * f],
          [1.02 * l, 0.38, 0.15 * f],
          [1.2 * l, -0.06, 0.125 * f],
          [1.36 * l, -0.46, 0.095 * f],
          [1.46 * l, -0.66, 0.05 * f],
        ],
        24,
        7,
        lg,
        h,
        q,
        0,
        [0.1, 9, 0.15, 0.12],
      ),
    );
    h.k = n;
    h.q = q;
    h.len = l;
    g.legs.push(h);
  }
  g.legFur = lg;
  g.lidFur = lid;
  root.body = g;

  root.paint = ({
    color: c,
    second: c2,
    marking = 0,
    legwear: wear = 0,
    eyes: sty = 0,
    iris,
    mouth: lip,
  }) => {
    const swap = (M, n, f) => {
      const t = M.uniforms.map.value;
      M.uniforms.map.value = seeded(n, f);
      t?.dispose();
    };
    swap(m, 11, () => pelt(c, c2, marking));
    swap(lg, 12, () => legFur(c, c2, wear));
    swap(pf, 13, () => feelerFur(c, c2));
    swap(lid, 14, () => lidFur(c));
    swap(eye, 16, () => eyePaint(sty, iris));
    scowl.visible = sty === 1;
    sleepy.visible = sty === 3;
    g.eyes.forEach((e, i) => e.scale.setScalar(sty === 1 ? 1 : i % 2 ? 1.1 : 1.05));
    swap(teal, 17, () => (lip ? jawFur(lip, mixHex(lip, '#000000', 0.5)) : jawFur()));
    swap(fang, 18, () => fangPaint(lip || undefined));
  };
  root.paint({ color, second, marking, legwear, eyes, iris, mouth });
  return root;
}
