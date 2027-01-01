// The notes. Read a line from left to right, one step after another:
//   D5   play it      .   rest      -   hold the last note      D4+F4   both at once
// The | only helps you read. `from` is the level where an instrument joins in, 0 to 3.
// Drums have one letter a step: x thump, o door, t tick, k tock, s brush, r bones, c hinge,
// p hands, f fingers, j jar, b pot, z brush on a tray, h rice in a tin.

export const SONGS = {
  // The theme. D minor. The trick is the flat second (E flat) that walks in just
  // before it comes home.
  chase: {
    name: 'The chase',
    bpm: 128,
    swing: 0.13,
    loud: 0.49,
    parts: [
      {
        play: 'bass',
        volume: 0.5,
        from: 0,
        notes: `
        D2 . A2 . D2 . A1 . | D2 . A2 . F2 . E2 . | G2 . D2 . G2 . Bb1 . | A1 . E2 . A1 . C#2 .
        D2 . A2 . D2 . A1 . | F2 . C2 . F2 . F#2 . | G2 . Eb2 . Bb1 . Eb2 . | A1 . A2 . D2 . . .
        Bb1 . F2 . Bb1 . D2 . | Bb1 . F2 . Bb1 . B1 . | A1 . E2 . A1 . C#2 . | A1 . E2 . A1 . F#2 .
        G2 . D2 . G2 . F2 . | E2 . Bb1 . E2 . G2 . | A1 . Bb1 . A1 . G2 . | F2 . E2 . Eb2 - C#2 .`,
      },
      {
        play: 'stab',
        volume: 0.13,
        from: 0,
        notes: `
        . D4+F4 . D4+F4 . D4+F4 . D4+F4 | . D4+F4 . D4+F4 . D4+G#4 . D4+A4
        . D4+G4 . D4+G4 . D4+G4 . D4+Bb4 | . C#4+G4 . C#4+G4 . C#4+E4 . C#4+E4
        . D4+F4 . D4+F4 . D4+F4 . D4+F4 | . C4+F4 . C4+A4 . C4+A4 . C4+A4
        . Eb4+G4 . Eb4+Bb4 . Eb4+G4 . Eb4+G4 | . C#4+G4 . C#4+E4 D4+F4 . . .
        . D4+F4 . D4+F4 . D4+Bb4 . D4+Bb4 | . D4+F4 . D4+F4 . D4+G#4 . D4+G#4
        . C#4+E4 . C#4+E4 . C#4+G4 . C#4+G4 | . C#4+E4 . C#4+E4 . C4+F#4 . C4+F#4
        . Bb3+D4 . Bb3+D4 . Bb3+G4 . Bb3+G4 | . Bb3+E4 . Bb3+E4 . Bb3+G4 . Bb3+G4
        . C#4+E4 . D4+F4 . C#4+E4 . C#4+G4 | D4+A4 . C#4+G4 . G3+Eb4 - . .`,
      },
      {
        play: 'box',
        volume: 0.17,
        from: 0,
        notes: `
        D5 . . A5 . F5 . Eb5 | D5 . A4 . . . . . | D5 . . Bb5 . G5 . F5 | E5 . C#5 . . . A4 .
        D5 . . A5 . F5 . Eb5 | D5 . F5 . C6 . A5 . | Bb5 . G5 . Eb5 . . D5 | C#5 . E5 . D5 . . .
        . . D6 . Bb5 . . . | . . G#5 . A5 . F5 . | . . C#6 . A5 . . . | . . F#5 . G5 . E5 .
        . . Bb5 . G5 . . . | . . E5 . F5 . Db5 . | C#5 . D5 . E5 . G5 . | A5 . G5 . Eb5 - . .`,
      },
      {
        play: 'reed',
        volume: 0.1,
        from: 1,
        notes: `
        . . . . . . . . | . . . . F4 E4 F4 . | . . . . . . . . | . . . . G4 F4 E4 .
        . . . . . . . . | . . . . A4 G4 F4 . | . . . . . . . . | . . . . . . D5 C#5
        D5 - - . . . Bb4 A4 | Bb4 - - . . . . . | C#5 - - . . . A4 G#4 | A4 - - . . . . .
        Bb4 - - . . . G4 F#4 | G4 - - . . . . . | E4 . F4 . G4 . Bb4 . | A4 . G4 . Eb4 - . .`,
      },
      {
        play: 'saw',
        volume: 0.07,
        from: 2,
        notes: `
        A5 - - - - - - - | F5 - - - G#5 - A5 - | Bb5 - - - - - - - | G5 - - - E5 - - -
        A5 - - - - - - - | C6 - - - A5 - - - | G5 - - - Bb5 - - - | A5 - G5 - F5 - - -
        F5 - - - - - - - | G#5 - - - A5 - - - | E5 - - - - - - - | F#5 - - - G5 - - -
        D5 - - - - - - - | E5 - - - Db5 - - - | C#5 - D5 - E5 - G5 - | A5 - Bb5 - A5 - - -`,
      },
      { drums: 'x . . . x . . . | x . . . x . x . | x . . . x . . . | x . . . x . o .', from: 0 },
      { drums: '. . t . . . k . | . . t . . . k k', from: 0 },
      { drums: '. . . . o . . . | . . . . o . . . | . . . . o . . . | . . . . o . r .', from: 1 },
      { drums: 's s s s s s s s', from: 2 },
      { drums: 't k t k t k t k', from: 3, volume: 0.7 },
      { drums: 'x . x . x . x .', from: 3, volume: 0.8 },
    ],
  },

  // Almost nothing, with a hole between 300 and 1200 hertz for other sounds to sit in.
  sneaking: {
    name: 'Sneaking',
    bpm: 92,
    swing: 0.2,
    parts: [
      {
        play: 'bass',
        volume: 0.5,
        from: 0,
        notes: `
        D2 . . . A1 . Bb1 . | . . . . . . . . | D2 . . . G#1 . A1 . | . . . . . . C#2 .
        D2 . . . A1 . Bb1 . | . . . . E2 . Eb2 . | D2 . . . . . . . | . . . . Bb1 . C#2 .`,
      },
      {
        play: 'box',
        volume: 0.055,
        from: 0,
        notes: `
        . . . . . . . . | . . . . A6 . Bb6 . | . . . . . . . . | . . . . . . . .
        . . . . . . . . | . . . . G#6 . A6 . | . . . . . . . . | . . . . . . . .`,
      },
      {
        play: 'bass',
        volume: 0.3,
        from: 1,
        notes: `
        . . D3 . . . . . | . . D3 . Eb3 . . . | . . D3 . . . . . | . . C#3 . . . . .
        . . D3 . . . . . | . . F3 . E3 . . . | . . D3 . . . . . | . . C#3 . . . . .`,
      },
      { drums: 't . . . k . . .', from: 0, volume: 0.35 },
      { drums: 'x . . . . . . . | x x . . . . . .', from: 1, volume: 0.55 },
      {
        drums: '. . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . c .',
        from: 0,
        volume: 0.6,
      },
    ],
  },

  // A slow waltz on a music box that needs winding.
  waltz: {
    name: 'Music box waltz',
    bpm: 84,
    swing: 0,
    parts: [
      {
        play: 'bass',
        volume: 0.3,
        from: 0,
        notes: `
        D2 - . . . . | C2 - . . . . | Bb1 - . . . . | A1 - . . . .
        G2 - . . . . | F2 - . . . . | E2 - . . . . | A1 - . . . .`,
      },
      {
        play: 'pluck',
        volume: 0.09,
        from: 0,
        notes: `
        . . F4+A4 . F4+A4 . | . . E4+G4 . E4+G4 . | . . D4+F4 . D4+F4 . | . . C#4+G4 . C#4+G4 .
        . . Bb3+D4 . Bb3+D4 . | . . A3+D4 . A3+D4 . | . . Bb3+D4 . G#3+D4 . | . . A3+C#4 . G3+C#4 .`,
      },
      {
        play: 'box',
        volume: 0.11,
        from: 0,
        notes: `
        A5 . . . F5 . | G5 . . . . . | F5 . . G5 F5 D5 | E5 . . . . .
        D5 . . . Bb5 . | A5 . . . . . | G#5 . . . B5 . | A5 . . . . .
        D6 . . . A5 . | C6 . . . . . | Bb5 . . A5 G5 F5 | E5 . . . G5 .
        Bb5 . . . G5 . | F5 . . . . . | E5 . . F5 G#5 . | A5 . . . . .`,
      },
      {
        play: 'pad',
        volume: 0.035,
        from: 0,
        notes: `
        D3 - - - - - | C3 - - - - - | Bb2 - - - - - | A2 - - - - -
        G2 - - - - - | F2 - - - - - | E3 - - - - - | A2 - - - - -`,
      },
    ],
  },

  // The theme with its shoes off.
  waiting: {
    name: 'Waiting room',
    bpm: 104,
    swing: 0.16,
    parts: [
      {
        play: 'bass',
        volume: 0.36,
        from: 0,
        notes: `
        D2 . . . A1 . . . | D2 . . . F2 . E2 . | G2 . . . D2 . . . | A1 . . . C#2 . . .`,
      },
      {
        play: 'pluck',
        volume: 0.1,
        from: 0,
        notes: `
        . . D4+F4 . . . D4+F4 . | . . D4+F4 . . . D4+G#4 .
        . . D4+G4 . . . D4+Bb4 . | . . C#4+G4 . . . C#4+E4 .`,
      },
      {
        play: 'box',
        volume: 0.08,
        from: 0,
        notes: `
        D5 . . A5 . F5 . Eb5 | D5 . A4 . . . . . | D5 . . Bb5 . G5 . F5 | E5 . C#5 . . . A4 .
        . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . . .`,
      },
      { drums: 'x . . . . . . .', from: 0, volume: 0.6 },
      { drums: '. . t . . . k .', from: 0, volume: 0.55 },
    ],
  },
};

const SEMITONE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

/** 'D5' to 74. */
export const noteNumber = (name) => {
  const [, letter, bend, octave] = /^([A-G])([#b]?)(\d)$/.exec(name);
  return SEMITONE[letter] + (bend === '#' ? 1 : bend === 'b' ? -1 : 0) + 12 * (+octave + 1);
};

/** A line of notes to a list with one entry a step: null, or { notes, length }. */
export function readNotes(text) {
  const steps = [];
  let last = null;
  for (const word of text.trim().split(/\s+/)) {
    if (word === '|') continue;
    if (word === '-' && last) last.length++;
    if (word === '.' || word === '-') {
      steps.push(null);
      continue;
    }
    last = { notes: word.split('+').map(noteNumber), length: 1 };
    steps.push(last);
  }
  return steps;
}

/** A line of drums to a list of letters. */
export const readDrums = (text) => [...text.replace(/[\s|]/g, '')];
