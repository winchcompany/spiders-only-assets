// The sounds themselves. Each one is a short recipe for the kit in kit.js.
// `seconds` is how long the file is. `play(kit)` plays it now.

const thump = (seconds, volume, to) => ({ seconds, volume, to, material: 'thump' });
const thread = (seconds, volume, to) => ({ seconds, volume, to, material: 'thread' });
const wood = (seconds, volume, to) => ({ seconds, volume, to, material: 'wood' });
const hinge = (seconds, volume, to) => ({ seconds, volume, to, material: 'hinge' });
const notes = (kit, pitches, step, options) =>
  pitches.forEach((f, i) => kit.tone(f, { ...options, at: (options.at || 0) + i * step }));

// ---------- buttons: felt, paper and wood, very short
// [body pitch, body volume, touch pitch, touch narrow, touch volume, seconds, more knocks: [when, pitch, volume]]
const BUTTONS = {
  felt: [205, 0.02, 1150, 0.9, 0.05, 0.05],
  paper: [0, 0, 2100, 0.7, 0.042, 0.085],
  peg: [285, 0.03, 1500, 1.4, 0.055, 0.055],
  back: [190, 0.036, 900, 1.2, 0.07, 0.07],
  start: [262, 0.032, 1300, 1.3, 0.048, 0.07, [0.075, 1.34, 1.1]],
  dice: [230, 0.024, 1500, 1.2, 0.055, 0.045, [0.055, 1.2, 0.8], [0.1, 0.9, 0.65], [0.135, 1.1, 0.5]],
};

function button(kit, kind) {
  const [body, bodyVolume, touch, narrow, touchVolume, seconds, ...more] = BUTTONS[kind];
  const { audio, destination, noise } = kit;
  const out = audio.createGain();
  // No two clicks in a row are quite the same.
  const luck = Math.random() * 2 - 1;
  out.gain.value = 1.25 * (1 + luck * 0.08);
  out.connect(destination);
  const shaped = (t, volume, rise) => {
    const g = audio.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(volume, t + rise);
    g.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
    g.connect(out);
    return g;
  };
  for (const [when, higher, louder] of [[0, 1, 1], ...more]) {
    const t = audio.currentTime + 0.012 + when;
    if (bodyVolume) {
      const f = body * higher * (1 + luck * 0.07);
      const o = audio.createOscillator();
      o.frequency.setValueAtTime(f * 1.12, t);
      o.frequency.exponentialRampToValueAtTime(f, t + 0.02);
      o.connect(shaped(t, bodyVolume * louder, 0.004));
      o.start(t);
      o.stop(t + seconds + 0.01);
    }
    const s = audio.createBufferSource();
    const band = audio.createBiquadFilter();
    s.buffer = noise;
    band.type = 'bandpass';
    band.frequency.value = touch * higher * (1 - luck * 0.1);
    band.Q.value = narrow;
    s.connect(band).connect(shaped(t, touchVolume * louder, bodyVolume ? 0.002 : 0.018));
    s.start(t, Math.random() * 0.9);
    s.stop(t + seconds + 0.01);
  }
}

// ---------- a whole cat comes down flat on wood
// The weight is low. The belly slap and the board are where small speakers can
// play them. Then the belly settles, small things on the shelf hop, and the cat is
// quite pleased with itself.
function catFlop(kit, size = 1.3) {
  const { envelope, oscillator, rub, now } = kit;
  const t = now(0);
  const p = 1 / size ** 0.55;
  const v = (0.8 + size * 0.16) * 0.4;
  oscillator('sine', 118 * p, 40 * p, t, 0.36, envelope(t, 0.003, v * 0.62, 0.34));
  oscillator('sine', 265 * p, 120 * p, t, 0.2, envelope(t, 0.003, v * 0.5, 0.18));
  rub(t, 0.002, v * 2.1, 0.13, 430 * p, 0.8);
  rub(t, 0.001, v * 0.8, 0.03, 1250, 0.9);
  for (const [f, u, d] of [
    [372, 0.3, 0.13],
    [611, 0.17, 0.08],
    [1015, 0.08, 0.05],
  ])
    oscillator('sine', f, f, t, d + 0.01, envelope(t, 0.001, v * u, d));
  oscillator('sine', 150 * p, 215 * p, t + 0.12, 0.1, envelope(t + 0.12, 0.02, v * 0.2, 0.08));
  oscillator('sine', 190 * p, 130 * p, t + 0.21, 0.1, envelope(t + 0.21, 0.015, v * 0.13, 0.08));
  let at = 0.13;
  for (let i = 0; i < 4; i++) {
    const f = 760 + Math.random() * 620;
    const u = v * 0.15 * (1 - i * 0.14);
    oscillator('sine', f, f, t + at, 0.05, envelope(t + at, 0.001, u, 0.035));
    rub(t + at, 0.001, u * 1.2, 0.012, 1900, 1);
    at += 0.05 + Math.random() * 0.06;
  }
  const high = size ** 0.3;
  kit.throat(
    [
      [0, 290 / high],
      [0.12, 330 / high],
      [0.27, 520 / high],
    ],
    {
      volume: 0.1,
      attack: 0.03,
      hold: 0.6,
      flutter: 27,
      rough: 0.42,
      voices: [1, 1.006],
      mouth: [
        [720, 2, 1],
        [1500, 4, 0.35],
      ],
      at: 0.5,
      to: kit.room,
    },
  );
}

// ---------- the jump scare
// A burst of air and three notes falling, with a thump under it. It starts at its
// loudest and is gone in half a second. The lid rounds off the highest points, so
// it is as loud as speakers go without crackling.
function scare(kit) {
  const { audio, destination, noise } = kit;
  const t = audio.currentTime + 0.01;
  const dull = audio.createBiquadFilter();
  const level = audio.createGain();
  const lid = audio.createWaveShaper();
  lid.curve = new Float32Array(2049).map((_, i) => {
    const x = i / 1024 - 1;
    const a = Math.abs(x);
    return a < 0.7 ? x : Math.sign(x) * (0.7 + 0.15 * Math.tanh((a - 0.7) / 0.15));
  });
  dull.type = 'lowpass';
  dull.Q.value = 0.3;
  dull.frequency.setValueAtTime(3000, t);
  dull.frequency.exponentialRampToValueAtTime(600, t + 0.55);
  level.gain.value = 0.57;
  dull.connect(level).connect(lid).connect(destination);
  const falling = (type, from, to, volume, seconds, target = dull) => {
    const o = audio.createOscillator();
    const g = audio.createGain();
    o.type = type;
    o.frequency.setValueAtTime(from, t);
    o.frequency.exponentialRampToValueAtTime(to, t + seconds);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(volume, t + 0.003);
    g.gain.setValueAtTime(volume, t + Math.min(0.2, seconds / 2));
    g.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
    o.connect(g).connect(target);
    o.start(t);
    o.stop(t + seconds);
  };
  falling('sawtooth', 1050, 380, 0.21, 0.6);
  falling('sawtooth', 982, 325, 0.19, 0.6);
  falling('square', 555, 160, 0.17, 0.6);
  falling('sawtooth', 50, 30, 0.34, 0.75);
  falling('sine', 140, 38, 0.62, 0.45, level);
  const burst = audio.createBufferSource();
  const band = audio.createBiquadFilter();
  const g = audio.createGain();
  burst.buffer = noise;
  band.type = 'bandpass';
  band.frequency.value = 1500;
  band.Q.value = 0.4;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.9, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
  burst.connect(band).connect(g).connect(dull);
  burst.start(t);
  burst.stop(t + 0.5);
}

const growl = (kit, volume, length) =>
  kit.throat(
    [
      [0, 62],
      [length * 0.4, 74],
      [length, 52],
    ],
    {
      volume,
      attack: 0.25,
      hold: 0.7,
      flutter: 23,
      rough: 0.5,
      voices: [1, 1.02, 1.5],
      mouth: [
        [190, 1.4, 1],
        [520, 2, 0.7],
        [1300, 4, 0.18],
      ],
    },
  );

export const effects = [
  { group: 'Buttons', id: 'button-felt', name: 'Felt', seconds: 0.2, play: (k) => button(k, 'felt') },
  { group: 'Buttons', id: 'button-paper', name: 'Paper', seconds: 0.2, play: (k) => button(k, 'paper') },
  { group: 'Buttons', id: 'button-peg', name: 'Peg', seconds: 0.2, play: (k) => button(k, 'peg') },
  { group: 'Buttons', id: 'button-back', name: 'Back', seconds: 0.2, play: (k) => button(k, 'back') },
  { group: 'Buttons', id: 'button-start', name: 'Start', seconds: 0.3, play: (k) => button(k, 'start') },
  { group: 'Buttons', id: 'button-dice', name: 'Dice', seconds: 0.4, play: (k) => button(k, 'dice') },

  {
    group: 'Silk',
    id: 'silk-throw',
    name: 'Throw a thread',
    seconds: 0.4,
    play: (k) => {
      k.hush({ seconds: 0.16, volume: 0.2, pitch: 3200, narrow: 2 });
      k.tone(420, thread(0.16, 0.1, 1100));
    },
  },
  {
    group: 'Silk',
    id: 'silk-stick',
    name: 'It sticks',
    seconds: 0.3,
    play: (k) => {
      k.hush({ seconds: 0.05, volume: 0.13, pitch: 750, narrow: 1.1 });
      k.tone(165, thump(0.06, 0.07, 120));
    },
  },
  {
    group: 'Silk',
    id: 'silk-pull',
    name: 'Pull',
    seconds: 0.3,
    play: (k) => {
      k.tone(205, thread(0.09, 0.05, 178));
      k.hush({ seconds: 0.07, volume: 0.05, pitch: 520, narrow: 2.5 });
    },
  },
  {
    group: 'Silk',
    id: 'silk-miss',
    name: 'Miss',
    seconds: 0.4,
    play: (k) => k.hush({ seconds: 0.16, volume: 0.16, pitch: 620, narrow: 0.9 }),
  },
  {
    group: 'Silk',
    id: 'hop',
    name: 'Hop',
    seconds: 0.4,
    play: (k) => {
      k.tone(190, thread(0.16, 0.12, 430));
      k.hush({ seconds: 0.06, volume: 0.12, pitch: 900 });
    },
  },

  {
    group: 'Good and bad',
    id: 'right',
    name: 'Right',
    seconds: 1.4,
    play: (k) => notes(k, [196, 247, 294, 392], 0.15, wood(0.3, 0.05)),
  },
  {
    group: 'Good and bad',
    id: 'wrong',
    name: 'Wrong',
    seconds: 0.7,
    play: (k) => k.tone(130, hinge(0.4, 0.08, 70)),
  },
  {
    group: 'Good and bad',
    id: 'golden',
    name: 'Golden',
    seconds: 1,
    play: (k) => notes(k, [392, 523, 659, 784, 1047], 0.08, wood(0.16, 0.05)),
  },
  {
    group: 'Good and bad',
    id: 'achievement',
    name: 'Achievement',
    seconds: 0.6,
    play: (k) => {
      k.tone(660, thread(0.09, 0.06));
      k.tone(990, { ...thread(0.14, 0.06), at: 0.09 });
    },
  },
  {
    group: 'Good and bad',
    id: 'glint',
    name: 'Glint',
    seconds: 0.9,
    play: (k) => notes(k, [1319, 1760, 2217], 0.09, thump(0.35, 0.05)),
  },

  {
    group: 'The house',
    id: 'phone',
    name: 'Phone',
    seconds: 1.3,
    play: (k) => {
      for (const at of [0, 0.09, 0.18, 0.27, 0.36, 0.45])
        k.tone((at * 100) % 18 ? 1480 : 1180, { ...thread(0.1, 0.05), at });
      k.hush({ seconds: 0.6, volume: 0.03, pitch: 2600, narrow: 3 });
    },
  },
  {
    group: 'The house',
    id: 'knock',
    name: 'Somebody knocks',
    seconds: 1.6,
    play: (k) => {
      for (const at of [0, 0.42, 0.84]) {
        k.tone(88, { ...thump(0.16, 0.3, 52), at });
        k.hush({ seconds: 0.07, volume: 0.22, pitch: 320, at });
      }
    },
  },
  {
    group: 'The house',
    id: 'paper-under-door',
    name: 'Paper under the door',
    seconds: 1.3,
    play: (k) => k.hush({ seconds: 0.9, volume: 0.06, pitch: 1900 }),
  },
  {
    group: 'The house',
    id: 'squeaky-duck',
    name: 'Squeaky duck',
    seconds: 0.6,
    play: (k) => {
      k.tone(900, wood(0.09, 0.12, 1500));
      k.tone(1500, { ...wood(0.16, 0.1, 800), at: 0.1 });
    },
  },
  {
    group: 'The house',
    id: 'mousetrap',
    name: 'Trap',
    seconds: 1,
    play: (k) => {
      k.hush({ seconds: 0.25, volume: 0.5, pitch: 900 });
      k.tone(260, hinge(0.6, 0.12, 60));
    },
  },

  {
    group: 'The cat',
    id: 'cat-purr',
    name: 'Purr',
    seconds: 4.4,
    play: (k) => {
      for (let i = 0; i < 4; i++)
        k.air({ volume: 0.55, pitch: 78, narrow: 2.2, rise: 0.4, fall: 0.7, at: i * 1.02 });
    },
  },
  {
    group: 'The cat',
    id: 'cat-breath',
    name: 'Breath',
    seconds: 2.2,
    play: (k) => k.air({ volume: 0.12, pitch: 380, narrow: 1.1, rise: 0.55, fall: 1.2 }),
  },
  { group: 'The cat', id: 'cat-growl', name: 'Growl', seconds: 1.8, play: (k) => growl(k, 0.15, 1.6) },
  {
    group: 'The cat',
    id: 'cat-teeth',
    name: 'Teeth clicking',
    seconds: 0.8,
    play: (k) => {
      for (let i = 0; i < 5; i++)
        k.air({
          volume: 0.14 * (1 - i * 0.12),
          pitch: 2300 + (i % 2) * 260,
          narrow: 4,
          rise: 0.004,
          fall: 0.05,
          at: i * 0.092 + (i > 2 ? 0.07 : 0),
        });
    },
  },
  {
    group: 'The cat',
    id: 'cat-gets-up',
    name: 'Gets up',
    seconds: 2.6,
    play: (k) => {
      k.air({ volume: 0.22, pitch: 260, narrow: 0.8, rise: 0.5, fall: 1.7 });
      k.air({ volume: 0.42, pitch: 170, narrow: 1.5, rise: 0.06, fall: 0.55, at: 0.75 });
      k.air({ volume: 0.3, pitch: 205, narrow: 1.5, rise: 0.08, fall: 0.65, at: 1.55 });
    },
  },
  {
    group: 'The cat',
    id: 'cat-leaps',
    name: 'Leaps',
    seconds: 0.8,
    play: (k) => {
      k.air({ volume: 0.2, pitch: 240, narrow: 0.8, rise: 0.05, fall: 0.45 });
      k.air({ volume: 0.07, pitch: 900, narrow: 0.9, rise: 0.12, fall: 0.35, at: 0.05 });
    },
  },
  { group: 'The cat', id: 'cat-flop', name: 'Flops down', seconds: 1.4, play: (k) => catFlop(k) },
  {
    group: 'The cat',
    id: 'paw-on-glass',
    name: 'Paw on glass',
    seconds: 0.9,
    play: (k) => {
      k.hush({ seconds: 0.1, volume: 0.9, pitch: 260 });
      k.hush({ seconds: 0.035, volume: 0.55, pitch: 1900, narrow: 1.6 });
      k.tone(92, thump(0.2, 0.55, 36));
      for (const [i, at] of [0.335, 0.455].entries()) {
        k.tone(710 + i * 90, { ...thump(0.075, 0.05, 980 + i * 120), at });
        k.hush({ seconds: 0.06, volume: 0.1, pitch: 1500, narrow: 3, at });
      }
    },
  },
  {
    group: 'The cat',
    id: 'heartbeat',
    name: 'Heartbeat',
    seconds: 3.2,
    play: (k) => {
      for (let i = 0; i < 4; i++) {
        k.tone(58, { ...thump(0.13, 0.2, 38), at: i * 0.75 });
        k.tone(50, { ...thump(0.15, 0.14, 34), at: i * 0.75 + 0.17 });
      }
    },
  },
  { group: 'The cat', id: 'jump-scare', name: 'Jump scare (loud)', seconds: 1, play: scare },
];
