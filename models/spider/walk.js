// How a spider walks. Taken from measurements of real ones: legs step in two teams
// of four, each foot stays stuck to one spot for about two thirds of a stride,
// the front legs pull, the back legs push, and the body hardly bounces.
// Move and turn the spider however you like, then call walk() once a frame.
// The feet work out the rest by themselves.
import * as T from 'three';
import { clamp, mix, vec } from '../../lib/core.js';

/**
 * duty: how much of a stride a foot stays down. height: how high it steps.
 */
const GAIT = { duty: 0.66, height: 0.62 };

const tmpV = vec();

const tmpQ = new T.Quaternion();

const tmpA = vec();

const tmpB = vec();

/**
 * Where each foot rests, from the middle of the body: front pair forward, back pair behind.
 */
const STANCE = [
  [2.3, -1.95],
  [2.5, -1.2],
  [2.5, 0.42],
  [1.9, 1.5],
];

/**
 * A leg has a thigh, a shin and a foot. Work out once which dot of its skin belongs to which.
 */
function rigLeg(l) {
  const s = l.len || 1,
    J = [
      [0, 0.1],
      [0.7 * s, 0.8],
      [1.17 * s, 0.02],
      [1.46 * s, -0.68],
    ],
    L = [0, 1, 2].map((i) => Math.hypot(J[i + 1][0] - J[i][0], J[i + 1][1] - J[i][1])),
    A = [0, 1, 2].map((i) => Math.atan2(J[i + 1][1] - J[i][1], J[i + 1][0] - J[i][0])),
    S = [0, L[0], L[0] + L[1]],
    parts = [];
  for (const o of l.children) {
    const P = o.geometry.attributes.position,
      N = o.geometry.attributes.normal,
      W_ = new Float32Array(P.count * 2);
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i) * l.q,
        y = P.getY(i);
      let best = 9,
        at = 0;
      for (let k = 0; k < 3; k++) {
        const dx = J[k + 1][0] - J[k][0],
          dy = J[k + 1][1] - J[k][1],
          u = clamp(((x - J[k][0]) * dx + (y - J[k][1]) * dy) / (L[k] * L[k]), 0, 1),
          d = Math.hypot(x - J[k][0] - dx * u, y - J[k][1] - dy * u);
        if (d < best) {
          best = d;
          at = S[k] + u * L[k];
        }
      }
      const w = (c, r) => {
        const u = clamp((at - c + r) / (2 * r), 0, 1);
        return u * u * (3 - 2 * u);
      };
      W_[i * 2] = w(S[1], 0.24);
      W_[i * 2 + 1] = w(S[2], 0.18);
    }
    P.setUsage(T.DynamicDrawUsage);
    N.setUsage(T.DynamicDrawUsage);
    o.frustumCulled = false;
    parts.push({ P, N, p0: P.array.slice(), n0: N.array.slice(), W_ });
  }
  l.rig = {
    J,
    L,
    A,
    parts,
    a: [...A],
    yaw: Math.atan2(-(STANCE[l.k][1] - l.position.z) * l.q, STANCE[l.k][0] - Math.abs(l.position.x)),
    w: vec(),
    from: vec(),
    to: vec(),
    s: 1,
    seen: false,
    lift: 0,
  };
}

/**
 * Put the tip of a leg at (x, y, z), measured from the hip, by turning the hip and bending two joints.
 */
function reachTo(l, x, y, z) {
  const r = l.rig,
    q = l.q;
  let yaw = Math.atan2(-z * q, x * q);
  const off = Math.atan2(Math.sin(yaw - r.yaw), Math.cos(yaw - r.yaw));
  const tw = 1;
  yaw = r.yaw + clamp(off, -tw, tw);
  l.rotation.set(0, yaw, 0);
  let X = Math.hypot(x, z) * Math.max(0.35, Math.cos(off - clamp(off, -tw, tw))),
    Y = y - r.J[0][1];
  const [a, b, c] = r.L,
    far = Math.hypot(X, Y) / (a + b + c);

  let f = clamp(-1.5 + far * 0.72 - Math.min(0, -Y - 0.2) * 0.5, -1.75, 0.5);
  while (f < -0.15 && Math.hypot(X - Math.cos(f) * c, Y - Math.sin(f) * c) > (a + b) * 0.96) f += 0.06;
  const ex = X - Math.cos(f) * c,
    ey = Y - Math.sin(f) * c,
    d = clamp(Math.hypot(ex, ey), Math.abs(a - b) + 0.02, (a + b) * 0.995),
    t = Math.atan2(ey, ex),
    k = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1)),
    t0 = t + k,
    kx = Math.cos(t0) * a,
    ky = Math.sin(t0) * a,
    t1 = Math.atan2(Math.sin(t) * d - ky, Math.cos(t) * d - kx);
  const T_ = [t0, t1, f],
    j = [
      [0, r.J[0][1]],
      [kx, ky + r.J[0][1]],
      [kx + Math.cos(t1) * b, ky + r.J[0][1] + Math.sin(t1) * b],
    ],
    M = [0, 1, 2].map((i) => {
      const g = T_[i] - r.A[i],
        C_ = Math.cos(g),
        S_ = Math.sin(g),
        o = r.J[i];
      return [C_, S_, j[i][0] - (C_ * o[0] - S_ * o[1]), j[i][1] - (S_ * o[0] + C_ * o[1])];
    });
  r.a = T_;
  for (const { P, N, p0, n0, W_ } of r.parts) {
    const p = P.array,
      n = N.array;
    for (let i = 0, m = P.count; i < m; i++) {
      const w1 = W_[i * 2],
        w2 = W_[i * 2 + 1],
        A0 = 1 - w1,
        A1 = w1 * (1 - w2),
        A2 = w1 * w2,
        C_ = M[0][0] * A0 + M[1][0] * A1 + M[2][0] * A2,
        S_ = M[0][1] * A0 + M[1][1] * A1 + M[2][1] * A2,
        X_ = M[0][2] * A0 + M[1][2] * A1 + M[2][2] * A2,
        Y_ = M[0][3] * A0 + M[1][3] * A1 + M[2][3] * A2,
        o = i * 3,
        u = p0[o] * q,
        v = p0[o + 1];
      p[o] = (C_ * u - S_ * v + X_) * q;
      p[o + 1] = S_ * u + C_ * v + Y_;
      const e = n0[o] * q,
        h = n0[o + 1];
      n[o] = (C_ * e - S_ * h) * q;
      n[o + 1] = S_ * e + C_ * h;
    }
    P.needsUpdate = N.needsUpdate = true;
  }
}

/**
 * Legs in the air, by pair: front ones reach, back ones trail.
 */
const AIRBORNE = [
  [2.35, 1.75, -2.1],
  [2.75, 1.1, -1.05],
  [2.35, 0.5, 1.05],
  [1.35, 0.35, 2.75],
];

export function walk(g, t, { up = false, wave = 0, air = false } = {}) {
  const root = g.parent,
    Z = root.scale.x,
    k_ =
      g.gait ||
      (g.gait = {
        t,
        ph: 0,
        v: vec(),
        p: root.position.clone(),
        still: 0,
        sp: 0,
        q: g.quaternion.clone(),
        dip: 0,
        tap: 0,
      }),
    dt = clamp((t - k_.t) / 1000, 0, 0.05),
    far_ = k_.p.distanceTo(root.position) > 5 || t < k_.t || t - k_.t > 400;
  k_.t = t;
  const n = tmpA.set(0, 1, 0).applyQuaternion(g.quaternion).clone(),
    iq = g.quaternion.clone().invert();

  const mv = tmpB.copy(root.position).sub(k_.p);
  k_.p.copy(root.position);
  tmpQ.copy(k_.q).invert().multiply(g.quaternion);
  const turn_ = 2 * Math.atan2(tmpQ.y * Math.sign(tmpQ.w || 1), Math.abs(tmpQ.w));
  k_.q.copy(g.quaternion);
  if (dt > 0 && !far_) k_.v.lerp(mv.multiplyScalar(1 / dt / Z), 1 - Math.exp(-dt * 22));
  if (far_) k_.v.set(0, 0, 0);
  const v = k_.v.length(),
    w = (k_.w = mix(k_.w || 0, dt > 0 && !far_ ? turn_ / dt : 0, 1 - Math.exp(-dt * 22))),
    go = v + Math.abs(w) * 2.1,
    moving = go > 0.6 && !air;
  k_.sp = mix(k_.sp, go, 1 - Math.exp(-dt * 12));
  k_.still = moving ? 0 : k_.still + dt;
  const L = clamp(1.3 + k_.sp * 0.12, 1.35, 2.75),
    duty = GAIT.duty - clamp(k_.sp - 9, 0, 8) * 0.012;
  const spin_ = clamp((Math.abs(w) * 1.6) / Math.max(v, 1), 0, 1),
    Lt = mix(L, Math.min(L, 1.15), spin_);
  if (moving) k_.ph = (k_.ph + Math.min(0.2, (go * dt) / Lt)) % 1;
  const lv = tmpV.copy(k_.v).applyQuaternion(iq);
  if (v > 0.01) lv.multiplyScalar((Math.min(1, v / 1.5) * Lt * duty * 0.5) / v);
  const ahead = lv.clone(),
    swing_ = moving ? clamp((w * Lt * duty * 0.5) / Math.max(go, 1), -0.5, 0.5) : 0,
    cT = Math.cos(swing_),
    sT = Math.sin(swing_);

  k_.dip = mix(k_.dip, air ? 0 : clamp(k_.sp * 0.012, 0, 0.13), 1 - Math.exp(-dt * 9));
  const s2 = moving ? Math.sin(k_.ph * 12.566) : 0;
  g.position.set(
    moving ? Math.sin(k_.ph * 6.283) * 0.035 : 0,
    0.02 - k_.dip + s2 * 0.025 + Math.sin(t * 0.0021) * 0.012,
    0,
  );

  const busy = [0, 0];
  for (const l of g.legs) if (l.rig?.s < 1) busy[(l.k + (l.q > 0 ? 1 : 0)) % 2] = 1;
  for (const l of g.legs) {
    if (!l.rig) rigLeg(l);
    const r = l.rig,
      team = (l.k + (l.q > 0 ? 1 : 0)) % 2,
      h = l.position,
      front = l.k === 0,
      held = (front && (up || wave)) || air,
      st_ = STANCE[l.k];
    const hx = l.q * st_[0],
      hz = st_[1];
    const foothold = () =>
      tmpA
        .set(
          hx * cT + hz * sT + ahead.x * (moving ? 1 : 0),
          0.05,
          hz * cT - hx * sT + ahead.z * (moving ? 1 : 0),
        )
        .multiplyScalar(Z)
        .applyQuaternion(g.quaternion)
        .add(root.position);
    if (!r.seen || far_) {
      r.w.copy(foothold());
      r.s = 1;
      r.seen = true;
      r.air = null;
      r.lift = 0;
    }
    if (held) {
      const q = air
          ? AIRBORNE[l.k]
          : [
              2.5 + (wave ? Math.sin(t * 0.006 + (l.q > 0 ? 1.6 : 0)) * 0.25 : 0),
              2.05 +
                (wave
                  ? Math.sin(t * 0.009 + (l.q > 0 ? 1.6 : 0)) * 0.4 * wave
                  : Math.sin(t * 0.003 + l.q) * 0.06),
              -1.75,
            ],
        to = tmpB.set(l.q * q[0], q[1] + (air ? Math.sin(t * 0.02 + l.k * 2 + l.q) * 0.05 : 0), q[2]);
      if (!r.air) r.air = tmpA.copy(r.w).sub(root.position).applyQuaternion(iq).divideScalar(Z).clone();
      r.air.lerp(to, 1 - Math.exp(-dt * (air ? 16 : 11)));
      reachTo(l, r.air.x - h.x - g.position.x, r.air.y - h.y - g.position.y, r.air.z - h.z);
      r.s = 1;
      continue;
    }
    if (r.air) {
      r.w.copy(r.air).multiplyScalar(Z).applyQuaternion(g.quaternion).add(root.position);
      r.air = null;
      r.from.copy(r.w);
      r.s = 0;
      r.fast = 1;
    }
    const p = (k_.ph + team * 0.5 + (3 - l.k) * 0.03) % 1,
      sw = 1 - duty,
      off =
        tmpB
          .copy(r.w)
          .sub(tmpA.set(hx, 0.05, hz).multiplyScalar(Z).applyQuaternion(g.quaternion).add(root.position))
          .length() / Z;
    if (r.s >= 1) {
      const lag = off > 1.95;
      if (
        moving
          ? (p < sw && !r.done) || (lag && !busy[1 - team])
          : k_.still > 0.07 && off > 0.42 && !busy[1 - team]
      ) {
        r.from.copy(r.w);
        r.s = 0;
        r.fast = moving ? 0 : 1;
        r.done = true;
        busy[team] = 1;
      }
      if (p >= sw) r.done = false;
    }
    let lift = 0;
    if (r.s < 1) {
      const T_ = moving ? Math.max(0.05, (sw * Lt) / Math.max(go, 2)) : 0.13;
      r.s = Math.min(1, r.s + dt / T_);
      r.to.copy(foothold());
      const e = r.s * r.s * (3 - 2 * r.s);
      r.w.lerpVectors(r.from, r.to, e);
      lift = Math.sin(Math.PI * r.s ** 0.8) * (moving ? GAIT.height * (front ? 1.15 : 0.9) : 0.4);
      if (r.s >= 1) {
        r.w.copy(r.to);
        lift = 0;
      }
    }

    if (front && k_.still > 1.4 && !wave) {
      const c = (t * 0.001 + (l.q > 0 ? 3.1 : 0)) % 6.3;
      if (c < 0.42) lift = Math.abs(Math.sin((c / 0.42) * Math.PI * 2)) * 0.3;
    }
    tmpA
      .copy(r.w)
      .addScaledVector(n, lift * Z)
      .sub(root.position)
      .applyQuaternion(iq)
      .divideScalar(Z);
    reachTo(l, tmpA.x - h.x - g.position.x, tmpA.y - h.y - g.position.y, tmpA.z - h.z);
  }

  const drum = moving ? 0.5 : Math.max(0, Math.sin(t * 0.0017)) > 0.55 ? 1 : 0.12;
  g.palps.forEach((q, i) => {
    q.rotation.x = mix(
      q.rotation.x,
      0.2 + Math.sin(t * (moving ? 0.018 : 0.024) + i * Math.PI) * 0.3 * drum,
      1 - Math.exp(-dt * 20),
    );
  });
}
