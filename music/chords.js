// Turns chords into a bass line and into chords with a rhythm.
//
//   const song = 'Dm | G7 | C | A7';                 one bar between two |, two chords in a bar with a space
//   bass(song, 'r . . . 5 . n .')                    one letter a step:
//        r the root   3 5 7 those notes of the chord   o the root an octave up
//        n half a step under the next root   - hold   . rest
//   chords(song, '. . x . . . x .')                  x the whole chord, 1 to 8 its notes one at a time, going up
//
// m minor, 7, m7, M7, 6, m6, o diminished, h half diminished.
// A pattern can have more bars than one: put | between them.
import { noteNumber } from './songs.js';

const KINDS = {
  '': [0, 4, 7],
  m: [0, 3, 7],
  7: [0, 4, 7, 10],
  m7: [0, 3, 7, 10],
  M7: [0, 4, 7, 11],
  6: [0, 4, 7, 9],
  m6: [0, 3, 7, 9],
  o: [0, 3, 6, 9],
  h: [0, 3, 6, 10],
};

function readChord(name) {
  const [, root, kind] = /^([A-G][#b]?)(.*)$/.exec(name);
  if (!KINDS[kind]) throw new Error(`No such chord: ${name}`);
  return { root: noteNumber(`${root}0`) % 12, kind: KINDS[kind] };
}
const readBars = (text) => text.split('|').map((bar) => bar.trim().split(/\s+/));

/** Walk through the pattern, and ask `play` which notes a letter means. */
function roll(song, pattern, play) {
  const bars = readBars(song).map((bar) => bar.map(readChord));
  const patterns = readBars(pattern);
  const steps = [];
  let last = null;
  bars.forEach((bar, i) => {
    const letters = patterns[i % patterns.length];
    letters.forEach((letter, j) => {
      const at = Math.floor((j * bar.length) / letters.length);
      const next = bar[at + 1] || bars[(i + 1) % bars.length][0];
      if (letter === '-' && last) last.length++;
      if (letter === '-' || letter === '.') return void steps.push(null);
      last = { notes: play(letter, bar[at], next), length: 1 };
      steps.push(last);
    });
  });
  return steps;
}

// The lowest notes stay between A1 and G#2.
const lowRoot = ({ root }) => (root > 8 ? 24 : 36) + root;

export const bass = (song, pattern) =>
  roll(song, pattern, (letter, chord, next) => {
    const root = lowRoot(chord);
    const [, third, fifth, seventh = fifth] = chord.kind;
    if (letter === 'r') return [root];
    if (letter === 'o') return [root + 12];
    if (letter === 'n') return [lowRoot(next) - 1];
    if (letter === '5') return [root + fifth > 45 ? root + fifth - 12 : root + fifth];
    return [root + (letter === '3' ? third : seventh)];
  });

/** lowest: no note of the chord goes under this one. */
export const chords = (song, pattern, lowest = 56) =>
  roll(song, pattern, (letter, { root, kind }) => {
    // a chord of four leaves the root to the bass
    const used = letter === 'x' && kind.length > 3 ? kind.slice(1) : kind;
    const notes = used.map((n) => lowest + ((((root + n - lowest) % 12) + 12) % 12)).sort((a, b) => a - b);
    if (letter === 'x') return notes;
    const at = letter - 1;
    return [notes[at % notes.length] + 12 * Math.floor(at / notes.length)];
  });

// ---------- putting pieces together

/** So many bars of nothing. */
export const rest = (bars, steps = 8) => Array(bars * steps).fill(null);
/** The same tune, so many half steps up. */
export const higher = (tune, by) =>
  tune.map((step) => step && { notes: step.notes.map((n) => n + by), length: step.length });
export const join = (...tunes) => tunes.flat();
export const inOrder = (...songs) => songs.join(' | ');
export const repeat = (text, times) => text.repeat(times);
