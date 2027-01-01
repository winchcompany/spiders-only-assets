// The music of the party games. The band that plays it is in player.js.
//
// Write the chords first. Then bass() and chords() make the low line and the chords out
// of them, and the tune goes on top as letters. Nothing sticks out that way, because
// everything comes from the same chords. chords.js says how to read those lines.
//
// bar: steps in a bar. key: the home note. loud: how loud all of it is, set by measuring.
// from: the level where an instrument joins in, 0 to 3.
import { bass, chords, higher, inOrder, join, repeat, rest } from './chords.js';
import { readNotes } from './songs.js';

export const PARTY = {};

// Wooden spoons ask, hands clap, the spoons answer.
{
  const verse = 'F | F | Bb | C7 | F | Dm | G7 C7 | F',
    middle = 'Dm | A7 | Dm | F7 | Bb | Bo | F D7 | G7 C7',
    song = inOrder(verse, verse, middle, verse),
    tune = readNotes(
      `
        C5 . F5 . A5 . . . | . . . . A5 G5 F5 . | D5 . F5 . Bb5 . . . | . . . . Bb5 A5 G5 .
        C5 . F5 . A5 . C6 . | D6 . A5 . F5 . D5 . | B4 . D5 F5 E5 . G5 Bb5 | A5 . F5 . . . . .`,
    ),
    middleTune = readNotes(
      `
        D6 . . C#6 D6 . A5 . | G5 . . F5 E5 . . . | F5 . . E5 F5 . D5 . | Eb5 . . . C5 . . .
        D5 . F5 . Bb5 . D6 . | B5 . F5 . G#5 . . . | A5 . C6 . F#5 . A5 . | G5 . B5 . C6 . E5 G5`,
    ),
    claps = '. . . . . . p p | p . . . . . . . |';
  PARTY['clapping-game'] = {
    name: 'Clapping game',
    bpm: 126,
    swing: 0.12,
    bar: 8,
    key: 'F',
    loud: 0.8,
    parts: [
      {
        play: 'bass',
        volume: 0.3,
        from: 0,
        notes: bass(song, 'r . . . 5 . . . | r . . . 5 . n .'),
      },
      {
        play: 'stab',
        volume: 0.12,
        from: 0,
        notes: chords(song, '. . x . . . x .'),
      },
      {
        play: 'spoons',
        volume: 0.2,
        from: 2,
        notes: join(tune, tune, middleTune, tune),
      },
      {
        play: 'piano',
        volume: 0.07,
        from: 2,
        notes: join(rest(8), higher(tune, -12), rest(8), higher(tune, -12)),
      },
      {
        play: 'whistle',
        volume: 0.05,
        from: 3,
        notes: join(tune, tune, middleTune, tune),
      },
      {
        drums: claps + claps + claps + '. . . . . . . . | . . . . p . p .',
        from: 1,
        volume: 0.8,
      },
      {
        drums: 'x . . . x . . .',
        from: 1,
        volume: 0.8,
      },
      {
        drums: '. . t . . . k .',
        from: 0,
      },
      {
        drums: 'h h h h h h h h',
        from: 3,
      },
      {
        drums: '. . . . z . . .',
        from: 3,
      },
    ],
  };
}

// Something heavy on a shelf, and how it comes down.
{
  const verse = 'Bb | Bb | F7 | F7 | F7 | F7 | Bb F7 | Bb',
    middle = 'Eb | Eb | Bb | Bb | C7 | C7 | F7 | F7',
    song = inOrder(verse, verse, middle, verse),
    tune = readNotes(
      `
        Bb2 . F2 . Bb2 . D3 . | F3 - D3 . Bb2 - . . | C3 . F2 . C3 . Eb3 . | G3 - Eb3 . C3 - . .
        A2 . C3 . Eb3 . A2 . | F3 - Eb3 . C3 . A2 . | Bb2 . D3 . F2 . A2 . | Bb2 - . . . . . .`,
    ),
    middleTune = readNotes(
      `
        G4 . Eb4 . Bb3 . G4 . | Ab4 . G4 . F4 . Eb4 . | F4 . D4 . Bb3 . F4 . | G4 . F4 . D4 . . .
        E4 . G4 . Bb4 . G4 . | E4 . C4 . E4 . G4 . | F4 - - . Eb4 - - . | C4 - - . A3 - . .`,
    ),
    falling = readNotes(
      `
        . . . . . . . . | . . . . . F5 - - | . . . . . . . . | . . . . . G5 - -
        . . . . . . . . | . . . . . . . . | . . . . . . . . | . . . Bb5 - - - .`,
    );
  PARTY['tuba-and-whistle'] = {
    name: 'Tuba and whistle',
    bpm: 108,
    swing: 0.16,
    bar: 8,
    key: 'Bb',
    loud: 0.7,
    parts: [
      {
        play: 'horn',
        volume: 0.2,
        from: 0,
        notes: join(tune, tune, bass(middle, 'r . . . 5 . . .'), tune),
      },
      {
        play: 'stab',
        volume: 0.13,
        from: 0,
        notes: chords(song, '. . x . . . x .'),
      },
      {
        play: 'whistle',
        volume: 0.085,
        from: 2,
        notes: join(rest(8), higher(tune, 24), rest(8), higher(tune, 24)),
      },
      {
        play: 'reed',
        volume: 0.12,
        from: 2,
        notes: join(rest(16), middleTune, rest(8)),
      },
      {
        play: 'fall',
        volume: 0.1,
        from: 2,
        notes: join(falling, rest(16), falling),
      },
      {
        play: 'box',
        volume: 0.09,
        from: 3,
        notes: join(rest(16), higher(middleTune, 12), rest(8)),
      },
      {
        drums: 'x . . . x . . .',
        from: 0,
        volume: 0.9,
      },
      {
        drums: '. . z . . . z .',
        from: 1,
        volume: 0.8,
      },
      {
        drums: '. . . . . . . . | . . . . . . . j',
        from: 1,
      },
      {
        drums: '. . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . b . b b',
        from: 2,
        volume: 0.8,
      },
      {
        drums: 'h h h h h h h h',
        from: 3,
      },
    ],
  };
}

// Rubber bands at full speed. In the middle everything rolls in threes.
{
  const verse = 'Am | Am | F | E7 | Am | Am | F E7 | Am',
    middle = 'Dm | Am | Dm | Am | F | C | Bb | E7',
    song = inOrder(verse, verse, middle, verse),
    tune = readNotes(
      `
        A3 . . A3 C4 . E4 . | D4 . C4 . A3 . G3 . | F3 . . F3 A3 . C4 . | B3 . G#3 . E3 . . .
        A3 . . A3 C4 . E4 . | G4 . E4 . D4 . C4 . | F4 . C4 . E4 . D4 B3 | A3 . . . A3 A3 A3 .`,
    ),
    middleTune = readNotes(
      `
        D5 . . F5 . . A5 . | E5 . . C5 . . A4 . | F5 . . A5 . . D6 . | C6 . . A5 . . E5 .
        A5 . . G5 . . F5 . | E5 . . G5 . . C5 . | D5 . . F5 . . Bb4 . | B4 . . D5 . G#4 B4 E5`,
    );
  PARTY['rubber-bands'] = {
    name: 'Rubber bands',
    bpm: 150,
    swing: 0.04,
    bar: 8,
    key: 'A',
    loud: 0.75,
    parts: [
      {
        play: 'bass',
        volume: 0.31,
        from: 0,
        notes: bass(song, 'r . r . 5 . r . | r . r . 5 . n .'),
      },
      {
        play: 'stab',
        volume: 0.11,
        from: 1,
        notes: chords(song, '. . x . . . x .'),
      },
      {
        play: 'twang',
        volume: 0.13,
        from: 2,
        notes: join(tune, tune, rest(8), tune),
      },
      {
        play: 'piano',
        volume: 0.08,
        from: 2,
        notes: join(rest(8), higher(tune, 12), rest(8), higher(tune, 12)),
      },
      {
        play: 'spoons',
        volume: 0.17,
        from: 2,
        notes: join(rest(16), middleTune, rest(8)),
      },
      {
        play: 'twang',
        volume: 0.06,
        from: 2,
        notes: join(rest(16), higher(middleTune, -12), rest(8)),
      },
      {
        play: 'whistle',
        volume: 0.05,
        from: 3,
        notes: join(higher(tune, 24), higher(tune, 24), middleTune, higher(tune, 24)),
      },
      {
        drums: 'x . . x . . x .',
        from: 0,
        volume: 0.85,
      },
      {
        drums: '. . . . z . . .',
        from: 1,
        volume: 1.2,
      },
      {
        drums: 't . t . t . t .',
        from: 0,
        volume: 0.5,
      },
      {
        drums: '. . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . b b b b',
        from: 2,
      },
      {
        drums: 'h h h h h h h h',
        from: 3,
      },
      {
        drums: '. . . . . . r .',
        from: 3,
        volume: 0.6,
      },
    ],
  };
}

// A tango full of holes.
{
  const verse = 'Gm | Gm | D7 | D7 | Cm | Gm | Eb | D7',
    middle = 'Eb | Bb | Cm | D7 | Eb | Gm | Ah | D7',
    song = inOrder(verse, verse, middle, verse),
    tune = readNotes(
      `
        D5 . . . Eb5 . D5 . | . . Bb4 . . . . . | C5 . . . D5 . C5 . | . . A4 . . . . .
        G4 . C5 . Eb5 . . . | D5 . . Bb4 . . G4 . | Bb4 . . . G4 . . . | A4 . . F#4 . . . .`,
    ),
    middleTune = readNotes(
      `
        G5 . . F5 Eb5 . . . | D5 . . F5 . . . . | Eb5 . . D5 C5 . . . | F#5 . . A5 . . . .
        Bb5 . . G5 Eb5 . . . | D5 . . G5 . . . . | C5 . Eb5 . G5 . . . | F#5 . . . D5 . . .`,
    );
  PARTY['tango-on-tiptoe'] = {
    name: 'Tango on tiptoe',
    bpm: 104,
    swing: 0,
    bar: 8,
    key: 'G',
    loud: 0.85,
    parts: [
      {
        play: 'bass',
        volume: 0.27,
        from: 0,
        notes: bass(song, 'r . . 5 r . 5 .'),
      },
      {
        play: 'pluck',
        volume: 0.15,
        from: 2,
        notes: join(tune, tune, rest(8), tune),
      },
      {
        play: 'piano',
        volume: 0.07,
        from: 2,
        notes: join(rest(8), higher(tune, -12), rest(8), higher(tune, -12)),
      },
      {
        play: 'box',
        volume: 0.13,
        from: 2,
        notes: join(rest(16), middleTune, rest(8)),
      },
      {
        play: 'stab',
        volume: 0.1,
        from: 1,
        notes: chords(song, '. . . . . . . . | . . . x . . x .'),
      },
      {
        play: 'reed',
        volume: 0.07,
        from: 3,
        notes: chords(song, '. . . . . . . . | . . . . 3 - 2 -', 62),
      },
      {
        drums: 'x . . x . . . .',
        from: 1,
        volume: 0.6,
      },
      {
        drums: '. . . . f . . .',
        from: 0,
        volume: 0.7,
      },
      {
        drums: '. . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . r .',
        from: 2,
        volume: 0.7,
      },
      {
        drums: '. . t . . . t t',
        from: 2,
        volume: 0.5,
      },
    ],
  };
}

// Somebody walks through the room and whistles.
{
  const verse = 'Cm | Cm | Fm | Cm | Ab | Fm | G7 | Cm G7',
    middle = 'Eb | Bb7 | Eb | G7 | Cm | Fm | Do | G7',
    song = inOrder(verse, verse, middle, verse),
    tune = readNotes(
      `
        G5 - - . Eb5 . F5 . | G5 . . . C5 . . . | Ab5 - - . F5 . G5 . | Eb5 - . . . . . .
        C5 . Eb5 . Ab5 . G5 . | F5 - - . C5 . . . | D5 . F5 . B4 . D5 . | C5 - . . . . . .`,
    ),
    middleTune = readNotes(
      `
        . . G5 . . . Bb5 . | . . F5 . . . D5 . | . . Eb5 . . . G5 . | . . F5 . . . B4 .
        . . C5 Eb5 G5 . . . | . . F5 Ab5 C6 . . . | . . B5 . Ab5 . F5 . | D5 . . . G5 . . .`,
    );
  PARTY['nothing-to-see'] = {
    name: 'Nothing to see here',
    bpm: 98,
    swing: 0.28,
    bar: 8,
    key: 'C',
    loud: 0.87,
    parts: [
      {
        play: 'bass',
        volume: 0.27,
        from: 0,
        notes: bass(song, 'r . 3 . 5 . n . | r . 5 . o . n .'),
      },
      {
        play: 'whistle',
        volume: 0.1,
        from: 2,
        notes: join(tune, rest(8), rest(8), tune),
      },
      {
        play: 'pins',
        volume: 0.13,
        from: 2,
        notes: join(rest(8), tune, rest(8), rest(8)),
      },
      {
        play: 'pluck',
        volume: 0.14,
        from: 2,
        notes: join(rest(16), middleTune, rest(8)),
      },
      {
        play: 'stab',
        volume: 0.08,
        from: 1,
        notes: chords(song, '. . . . . . . x | . . . x . . . .'),
      },
      {
        play: 'piano',
        volume: 0.06,
        from: 3,
        notes: chords(song, '. . x . . . . x'),
      },
      {
        drums: '. . f . . . f .',
        from: 0,
        volume: 0.8,
      },
      {
        drums: 'x . . . . . . .',
        from: 1,
        volume: 0.6,
      },
      {
        drums: 't . . t t . . t',
        from: 3,
        volume: 0.5,
      },
      {
        drums: repeat('. . . . . . . . | ', 7) + '. . . . . . . c',
        from: 2,
        volume: 0.7,
      },
    ],
  };
}

// A floorboard on every beat, a bass that struts, hands. The longest one.
{
  const verse = 'Em7 | Em7 | A7 | A7 | CM7 | Am7 | B7 | B7',
    middle = 'CM7 | D | Bm7 | Em7 | Am7 | D7 | GM7 | B7',
    strut = 'Em7 | Em7 | A7 | A7 | Em7 | Em7 | A7 | B7',
    song = inOrder(verse, verse, middle, verse, strut, middle),
    tune = readNotes(
      `
        B4 . . E5 . . G5 . | F#5 . E5 . . D5 . . | C#5 . . E5 . . A5 . | G5 . E5 . . C#5 . .
        B4 . . E5 . . G5 . | A5 . G5 . . E5 . . | F#5 . . A5 . . D#5 . | B4 . . . D#5 . F#5 .`,
    ),
    middleTune = readNotes(
      `
        G5 - - - - - B5 - | A5 - - - - - F#5 - | D5 - - - - - F#5 - | G5 - - - - - . .
        C6 - - - B5 - A5 - | F#5 - - - - - A5 - | B5 - - - G5 - - - | A5 - - - F#5 - D#5 -`,
    ),
    extra = readNotes(
      `
        . . E5 . . . G5 . | . . D5 . . . B4 . | . . C#5 . . . E5 . | . . G5 . . . E5 .
        . . E5 . . . G5 . | . . B5 . . . G5 . | . . A5 . . . E5 . | . . D#5 . F#5 . A5 .`,
    );
  PARTY['runway'] = {
    name: 'The runway',
    bpm: 118,
    swing: 0.06,
    bar: 8,
    key: 'E',
    loud: 0.65,
    parts: [
      {
        play: 'bass',
        volume: 0.31,
        from: 0,
        notes: bass(song, 'r . o r . r o . | r . o . 5 . o n'),
      },
      {
        play: 'piano',
        volume: 0.13,
        from: 2,
        notes: join(tune, tune, rest(8), tune, rest(8), rest(8)),
      },
      {
        play: 'stab',
        volume: 0.1,
        from: 1,
        notes: chords(song, '. . x . . . x . | . . x . . x . .'),
      },
      {
        play: 'pins',
        volume: 0.12,
        from: 1,
        notes: join(rest(32), extra, rest(8)),
      },
      {
        play: 'saw',
        volume: 0.075,
        from: 2,
        notes: join(rest(16), middleTune, rest(16), middleTune),
      },
      {
        play: 'pluck',
        volume: 0.09,
        from: 2,
        notes: join(
          rest(16),
          chords(middle, '1 . 2 3 . 2 4 .', 62),
          rest(16),
          chords(middle, '1 . 2 3 . 2 4 .', 62),
        ),
      },
      {
        play: 'reed',
        volume: 0.12,
        from: 3,
        notes: join(rest(8), higher(tune, -12), rest(8), higher(tune, -12), rest(16)),
      },
      {
        drums: 'x . x . x . x .',
        from: 1,
        volume: 0.8,
      },
      {
        drums: '. . p . . . p .',
        from: 0,
        volume: 0.85,
      },
      {
        drums: '. h . h . h . h',
        from: 2,
        volume: 1.3,
      },
      {
        drums: 'h h h h h h h h',
        from: 3,
        volume: 1.2,
      },
      {
        drums: repeat('. . . . . . . . | ', 7) + '. . . . b . b b',
        from: 2,
      },
    ],
  };
}

// Music for a very small restaurant.
{
  const verse = 'CM7 | A7 | Dm7 | G7 | Em7 | A7 | Dm7 | G7',
    middle = 'FM7 | Fm6 | Em7 | A7 | D7 | D7 | Dm7 | G7',
    song = inOrder(verse, verse, middle, verse),
    tune = readNotes(
      `
        E5 - . B4 D5 . B4 . | C#5 - - . . . E5 . | F5 - . D5 E5 . C5 . | B4 - - . . . D5 .
        G5 - . D5 E5 . B4 . | C#5 . E5 . G5 . . . | F5 . E5 . D5 . A4 . | B4 - - . . . . .`,
    ),
    middleTune = readNotes(
      `
        A5 - . . G5 . E5 . | Ab5 - . . F5 . D5 . | G5 - . . E5 . B4 . | C#5 - - . . . . .
        F#5 - . . A5 . C6 . | A5 . F#5 . D5 . . . | F5 . D5 . C5 . A4 . | G4 . B4 . D5 . F5 .`,
    );
  PARTY['tiny-restaurant'] = {
    name: 'Tiny restaurant',
    bpm: 106,
    swing: 0.05,
    bar: 8,
    key: 'C',
    loud: 0.72,
    parts: [
      {
        play: 'bass',
        volume: 0.22,
        from: 0,
        notes: bass(song, 'r . . 5 5 . . r'),
      },
      {
        play: 'pluck',
        volume: 0.085,
        from: 0,
        notes: chords(song, 'x . . x . . x . | . . x . . x . .'),
      },
      {
        play: 'reed',
        volume: 0.1,
        from: 2,
        notes: join(higher(tune, -12), rest(8), rest(8), higher(tune, -12)),
      },
      {
        play: 'pins',
        volume: 0.12,
        from: 2,
        notes: join(rest(8), tune, rest(8), rest(8)),
      },
      {
        play: 'whistle',
        volume: 0.055,
        from: 2,
        notes: join(rest(16), middleTune, rest(8)),
      },
      {
        play: 'piano',
        volume: 0.05,
        from: 3,
        notes: chords(song, '. . . . . x . .', 60),
      },
      {
        drums: 'h . h h . h h .',
        from: 0,
        volume: 0.9,
      },
      {
        drums: 't . . t . . t .',
        from: 1,
        volume: 0.4,
      },
      {
        drums: '. . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . j .',
        from: 0,
      },
    ],
  };
}

// A professor who is very sure of himself, and a clock.
{
  const verse = 'Am | D | Am | D | F | C | Dm | E7',
    middle = 'Am | G | F | E7 | Am | G | F E7 | Am',
    song = inOrder(verse, verse, middle, verse),
    tune = readNotes(
      `
        A3 . C4 . E4 . D4 C4 | D4 . F#4 . A4 . . . | G4 . E4 . C4 . E4 D4 | F#4 . D4 . A3 . . .
        C4 . A3 . F4 . E4 D4 | E4 . G4 . C5 . . . | D5 C5 A4 . F4 . D4 . | E4 . G#4 . B4 . . .`,
    ),
    middleTune = readNotes(
      `
        E5 . . A5 . . C6 . | B5 . . G5 . . D5 . | C5 . . F5 . . A5 . | G#5 . . E5 . . . .
        E5 . . A5 . . C6 . | D6 . . B5 . . G5 . | A5 . F5 . E5 . G#5 . | A5 . . . . . . .`,
    );
  PARTY['professor'] = {
    name: 'The professor',
    bpm: 94,
    swing: 0.1,
    bar: 8,
    key: 'A',
    loud: 0.74,
    parts: [
      {
        play: 'bass',
        volume: 0.27,
        from: 0,
        notes: bass(song, 'r . . . 5 . . .'),
      },
      {
        play: 'pluck',
        volume: 0.1,
        from: 0,
        notes: chords(song, '. 1 3 2 . 1 3 2', 60),
      },
      {
        play: 'reed',
        volume: 0.11,
        from: 2,
        notes: join(tune, rest(8), rest(8), tune),
      },
      {
        play: 'horn',
        volume: 0.08,
        from: 2,
        notes: join(rest(8), tune, rest(8), rest(8)),
      },
      {
        play: 'box',
        volume: 0.1,
        from: 2,
        notes: join(rest(16), middleTune, rest(8)),
      },
      {
        drums: 't . k . t . k .',
        from: 0,
        volume: 0.5,
      },
      {
        drums: 'x . . . . . . .',
        from: 1,
        volume: 0.5,
      },
      {
        drums: repeat('. . . . . . . . | ', 7) + '. . . . . . j .',
        from: 2,
      },
      {
        play: 'stab',
        volume: 0.06,
        from: 3,
        notes: chords(song, '. . x . . . x .', 60),
      },
      {
        drums: 'h h h h h h h h',
        from: 3,
        volume: 0.7,
      },
    ],
  };
}

// A warm spot on the couch and nowhere to be.
{
  const verse = 'EbM7 | Cm7 | Fm7 | Bb7 | Gm7 | C7 | Fm7 | Bb7',
    middle = 'AbM7 | Abm6 | Gm7 | C7 | F7 | F7 | Fm7 | Bb7',
    song = inOrder(verse, verse, middle, verse),
    tune = readNotes(
      `
        G5 - - - F5 - Eb5 - | . . G4 . Bb4 . C5 . | Eb5 - - - C5 - Ab4 - | . . F4 . Ab4 . Bb4 .
        D5 - - - F5 - D5 - | E5 - - - . . . . | Eb5 - C5 - Ab4 - C5 - | D5 - - - . . . .`,
    ),
    middleTune = readNotes(
      `
        C5 . Eb5 . G5 . . . | B4 . Eb5 . F5 . . . | Bb4 . D5 . F5 . . . | Bb4 . E5 . G5 . . .
        A4 . C5 . Eb5 . . . | F5 . Eb5 . C5 . A4 . | Ab4 . C5 . Eb5 . . . | D5 . . . Bb4 . . .`,
    );
  PARTY['warm-spot'] = {
    name: 'A warm spot',
    bpm: 82,
    swing: 0.3,
    bar: 8,
    key: 'Eb',
    loud: 0.68,
    parts: [
      {
        play: 'bass',
        volume: 0.25,
        from: 0,
        notes: bass(song, 'r . . . 5 . . n'),
      },
      {
        play: 'piano',
        volume: 0.065,
        from: 0,
        notes: chords(song, '. . x . . . x -'),
      },
      {
        play: 'saw',
        volume: 0.07,
        from: 2,
        notes: join(tune, rest(8), rest(8), tune),
      },
      {
        play: 'reed',
        volume: 0.075,
        from: 2,
        notes: join(rest(8), higher(tune, -12), rest(8), rest(8)),
      },
      {
        play: 'pins',
        volume: 0.12,
        from: 2,
        notes: join(rest(16), middleTune, rest(8)),
      },
      {
        drums: '. . z . . . z .',
        from: 0,
        volume: 0.45,
      },
      {
        drums: 'h . . h h . . h',
        from: 1,
        volume: 0.7,
      },
      {
        drums: 'x . . . . . . .',
        from: 1,
        volume: 0.45,
      },
      {
        play: 'pluck',
        volume: 0.07,
        from: 3,
        notes: chords(song, '1 . 2 3 . 2 4 .', 60),
      },
    ],
  };
}

// Six to the bar, a wheel that keeps turning.
{
  const verse = 'Em | C | G | D | Em | C | Am | B7',
    middle = 'C | D | G | Em | C | D | B7 | B7',
    song = inOrder(verse, verse, middle, verse),
    tune = readNotes(
      `
        B4 - - G5 - - | E5 - - - - - | D5 - - B4 - - | A4 - - - - -
        G4 - - B4 - - | E5 - - G5 - - | C5 - - A4 - - | B4 - - - - -`,
    ),
    middleTune = readNotes(
      `
        G5 - - E5 - - | F#5 - - D5 - - | B5 - - - - - | G5 - - - - -
        C6 - - G5 - - | A5 - - F#5 - - | F#5 - - D#5 - - | B4 - - - - -`,
    );
  PARTY['spinning-wheel'] = {
    name: 'Spinning wheel',
    bpm: 104,
    swing: 0,
    bar: 6,
    key: 'E',
    loud: 0.88,
    parts: [
      {
        play: 'bass',
        volume: 0.24,
        from: 0,
        notes: bass(song, 'r - - - - .'),
      },
      {
        play: 'pins',
        volume: 0.075,
        from: 0,
        notes: chords(song, '1 2 3 4 3 2 | 1 3 4 5 4 3', 59),
      },
      {
        play: 'whistle',
        volume: 0.055,
        from: 2,
        notes: join(tune, rest(8, 6), rest(8, 6), tune),
      },
      {
        play: 'box',
        volume: 0.09,
        from: 2,
        notes: join(rest(8, 6), tune, rest(8, 6), rest(8, 6)),
      },
      {
        play: 'saw',
        volume: 0.055,
        from: 2,
        notes: join(rest(16, 6), middleTune, rest(8, 6)),
      },
      {
        play: 'pad',
        volume: 0.03,
        from: 1,
        notes: chords(song, '1 - - - - -', 52),
      },
      {
        drums: '. . . h . .',
        from: 1,
      },
      {
        drums: 'x . . . . .',
        from: 3,
        volume: 0.5,
      },
    ],
  };
}

// One line goes from the music box to the whistle to the string to the tuba, and is
// wrong in a new way each time. Then it goes back up.
{
  const verse = 'Cm | G7 | Cm | G7 | Cm | G7 | Cm | Ab G7',
    middle = 'Eb | Bb | Fm | Cm | Ab | Eb | D7 | G7',
    song = inOrder(verse, middle, verse, middle),
    lines = [
      readNotes(`C5 . Eb5 . G5 . F5 Eb5 | D5 . B4 . G4 . . .`),
      readNotes(`C5 . Eb5 . G5 . Ab5 G5 | F5 . D5 . B4 . . .`),
      readNotes(`C5 . F5 . G5 . Ab5 B5 | D6 . B5 . F5 . . .`),
      readNotes(`C3 . F#3 . G3 . Eb3 F#3 | G3 . . . G2 . . .`),
    ],
    goingDown = (i) => join(rest(i * 2), lines[i], rest(6 - i * 2)),
    goingUp = (i) => join(rest(6 - i * 2), lines[i], rest(i * 2)),
    middleTune = readNotes(
      `
        Bb4 . G4 . . . Eb5 . | D5 . Bb4 . . . F4 . | Ab4 . C5 . . . F5 . | Eb5 . C5 . . . G4 .
        C5 . Ab4 . . . Eb5 . | G5 . Eb5 . . . Bb4 . | A4 . C5 . . . F#5 . | F5 . D5 . B4 . G4 .`,
    ),
    passedOn = (i) => join(goingDown(i), rest(8), goingUp(i), rest(8));
  PARTY['whispers'] = {
    name: 'Whispers',
    bpm: 100,
    swing: 0.12,
    bar: 8,
    key: 'C',
    loud: 0.69,
    parts: [
      {
        play: 'bass',
        volume: 0.25,
        from: 0,
        notes: bass(song, 'r . . . 5 . . .'),
      },
      {
        play: 'pluck',
        volume: 0.075,
        from: 0,
        notes: chords(song, '. . x . . . x .'),
      },
      {
        play: 'box',
        volume: 0.12,
        from: 2,
        notes: passedOn(0),
      },
      {
        play: 'whistle',
        volume: 0.075,
        from: 2,
        notes: passedOn(1),
      },
      {
        play: 'twang',
        volume: 0.06,
        from: 2,
        notes: higher(passedOn(2), -12),
      },
      {
        play: 'horn',
        volume: 0.15,
        from: 2,
        notes: passedOn(3),
      },
      {
        play: 'pins',
        volume: 0.11,
        from: 1,
        notes: join(rest(8), middleTune, rest(8), middleTune),
      },
      {
        drums: '. . t . . . t .',
        from: 0,
        volume: 0.4,
      },
      {
        drums: 'x . . . . . . .',
        from: 1,
        volume: 0.45,
      },
      {
        drums: 'h . h h h . h h',
        from: 2,
        volume: 0.6,
      },
      {
        drums: 'x . . x . . x .',
        from: 3,
        volume: 0.5,
      },
      {
        play: 'reed',
        volume: 0.045,
        from: 3,
        notes: chords(song, '. . . . x . . .', 60),
      },
    ],
  };
}

// Low string, slow clock.
{
  const verse = 'F#m | F#m | D | C#7 | F#m | Bm | G | C#7',
    middle = 'D | A | Bm | F#m | D | E | C#7 | C#7',
    song = inOrder(verse, verse, middle, verse),
    tune = readNotes(
      `
        F#3 . A3 . C#4 . . . | . . B3 A3 F#3 . . . | D3 . F#3 . A3 . . . | . . G#3 . F3 . . .
        F#3 . A3 . C#4 . E4 . | D4 . . . B3 . . . | D4 . B3 . G3 . . . | G#3 . B3 . F3 . . .`,
    ),
    middleTune = readNotes(
      `
        A5 . F#5 . . . D5 . | E5 . C#5 . . . A4 . | D5 . F#5 . . . B5 . | A5 . . . . . C#5 .
        F#5 . A5 . . . D6 . | B5 . G#5 . . . E5 . | F5 . G#5 . . . C#6 . | B5 . G#5 . F5 . . .`,
    );
  PARTY['something-asleep'] = {
    name: 'Something asleep',
    bpm: 90,
    swing: 0.18,
    bar: 8,
    key: 'F#',
    loud: 0.72,
    parts: [
      {
        play: 'bass',
        volume: 0.28,
        from: 0,
        notes: bass(song, 'r . . . . . 5 . | r . . . . . n .'),
      },
      {
        play: 'twang',
        volume: 0.1,
        from: 2,
        notes: join(tune, rest(8), rest(8), tune),
      },
      {
        play: 'piano',
        volume: 0.1,
        from: 2,
        notes: join(rest(8), higher(tune, 12), rest(8), rest(8)),
      },
      {
        play: 'box',
        volume: 0.085,
        from: 2,
        notes: join(rest(16), middleTune, rest(8)),
      },
      {
        play: 'pluck',
        volume: 0.07,
        from: 1,
        notes: chords(song, '. . . . x . . .'),
      },
      {
        play: 'pad',
        volume: 0.03,
        from: 0,
        notes: chords(song, '1 - - - - - - -', 52),
      },
      {
        drums: 't . . . k . . .',
        from: 0,
        volume: 0.5,
      },
      {
        drums: 'x . . x . . . .',
        from: 3,
        volume: 0.6,
      },
      {
        drums: '. . . . f . . .',
        from: 2,
        volume: 0.45,
      },
    ],
  };
}

// Seven to the bar, with a bell at the end of a line.
{
  const verse = 'D | D | G | A | Bm | G | Em | A',
    middle = 'Bm | F#m | G | D | Em | Bm | G | A',
    song = inOrder(verse, verse, middle, verse),
    tune = readNotes(
      `
        D5 . F#5 . A5 . . | F#5 . E5 . D5 . . | G5 . B5 . D6 . . | C#6 . A5 . E5 . .
        B4 . D5 . F#5 . . | G5 . D5 . B4 . . | E5 . G5 . B5 . . | A5 . E5 . C#5 . .`,
    ),
    middleTune = readNotes(
      `
        F#5 . . D5 . B4 . | C#5 . . A4 . F#4 . | D5 . . G5 . B5 . | A5 . . F#5 . D5 .
        G5 . . E5 . B4 . | D5 . . F#5 . B5 . | G5 . . B5 . D6 . | C#6 . . A5 . E5 .`,
    );
  PARTY['typewriter'] = {
    name: 'Old typewriter',
    bpm: 112,
    swing: 0,
    bar: 7,
    key: 'D',
    loud: 0.77,
    parts: [
      {
        play: 'bass',
        volume: 0.22,
        from: 0,
        notes: bass(song, 'r . . . 5 . .'),
      },
      {
        play: 'pluck',
        volume: 0.075,
        from: 0,
        notes: chords(song, '. . x . . . x'),
      },
      {
        play: 'pins',
        volume: 0.13,
        from: 2,
        notes: join(tune, rest(8, 7), rest(8, 7), tune),
      },
      {
        play: 'spoons',
        volume: 0.12,
        from: 2,
        notes: join(rest(8, 7), tune, rest(8, 7), rest(8, 7)),
      },
      {
        play: 'box',
        volume: 0.09,
        from: 2,
        notes: join(rest(16, 7), middleTune, rest(8, 7)),
      },
      {
        drums: 't . k . t k .',
        from: 0,
        volume: 0.45,
      },
      {
        drums: 'x . . . x . .',
        from: 3,
        volume: 0.6,
      },
      {
        drums: '. h . h . . h',
        from: 1,
        volume: 0.8,
      },
      {
        drums: repeat('. . . . . . . | ', 7) + '. . . . . j .',
        from: 1,
      },
    ],
  };
}

// The low one says something, the high one has a better idea.
{
  const verse = 'G | G | C | C | A7 | A7 | D7 | D7',
    middle = 'Em | Em | A7 | D7 | Em | C | A7 | D7',
    song = inOrder(verse, verse, middle, verse),
    lowVoice = readNotes(
      `
        G2 . B2 . D3 . E3 . | . . . . . . . . | C3 . E3 . G3 . A3 . | . . . . . . . .
        A2 . C#3 . E3 . G3 . | . . . . . . . . | D3 . F#3 . A3 . C4 . | . . . . . . . .`,
    ),
    highVoice = readNotes(
      `
        . . . . . . . . | D5 . B4 . G4 . . . | . . . . . . . . | G4 . E4 . C5 . . .
        . . . . . . . . | E5 . C#5 . A4 . . . | . . . . . . . . | C5 A4 F#4 . D4 . . .`,
    ),
    lowMiddle = readNotes(
      `
        E3 . G3 . . . . . | B2 . E3 . . . . . | A2 . C#3 . . . . . | D3 . A2 . . . . .
        E3 . G3 . . . . . | C3 . E3 . . . . . | A2 . E3 . . . . . | D3 . . . D3 . D3 .`,
    ),
    highMiddle = readNotes(
      `
        . . . . B4 . E5 . | . . . . G4 . B4 . | . . . . E4 . G4 . | . . . . F#4 . A4 .
        . . . . B4 . E5 . | . . . . G4 . C5 . | . . . . C#5 . E5 . | F#4 . . . A4 . C5 .`,
    );
  PARTY['two-opinions'] = {
    name: 'Two opinions',
    bpm: 116,
    swing: 0.2,
    bar: 8,
    key: 'G',
    loud: 0.61,
    parts: [
      {
        play: 'bass',
        volume: 0.21,
        from: 0,
        notes: bass(song, 'r . . . 5 . . .'),
      },
      {
        play: 'pluck',
        volume: 0.085,
        from: 0,
        notes: chords(song, '. . x . . . x x'),
      },
      {
        play: 'reed',
        volume: 0.2,
        from: 2,
        notes: join(lowVoice, lowVoice, lowMiddle, lowVoice),
      },
      {
        play: 'whistle',
        volume: 0.09,
        from: 2,
        notes: join(highVoice, rest(8), highMiddle, highVoice),
      },
      {
        play: 'spoons',
        volume: 0.15,
        from: 2,
        notes: join(rest(8), higher(highVoice, 12), rest(16)),
      },
      {
        drums: 'x . . . . . . .',
        from: 1,
        volume: 0.6,
      },
      {
        drums: '. . t . . . t .',
        from: 0,
        volume: 0.5,
      },
      {
        drums: '. . . . z . . .',
        from: 1,
        volume: 0.6,
      },
      {
        drums: '. . . . . . . . | . . . . . . b b',
        from: 2,
        volume: 0.6,
      },
      {
        drums: 'h h h h h h h h',
        from: 3,
      },
      {
        drums: 'x . . . x . x .',
        from: 3,
        volume: 0.5,
      },
    ],
  };
}
