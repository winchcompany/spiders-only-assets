// The page with the sounds. Everything is made while you listen. The files are there to take.
import { effects } from '../sounds/effects.js';
import { soundKit } from '../sounds/kit.js';
import { SONGS, STINGS, musicPlayer } from '../music/player.js';

let audio, kit, loudKit, music;
/** Browsers allow sound only after a press, so this starts with the first one. */
function ready() {
  if (!audio) {
    audio = new AudioContext();
    // The game plays its sounds softly, under everything else. Here they're alone, so
    // turn them up. The jump scare is loud enough.
    const up = audio.createGain();
    const lid = audio.createDynamicsCompressor();
    up.gain.value = 3.5;
    lid.threshold.value = -8;
    lid.ratio.value = 16;
    up.connect(lid).connect(audio.destination);
    kit = soundKit(audio, up);
    loudKit = soundKit(audio, audio.destination);
    music = musicPlayer(audio, audio.destination);
  }
  audio.resume();
}

const make = (tag, props = {}, ...inside) => {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...inside);
  return e;
};
const file = (path, name) =>
  make('a', { href: path, download: '', textContent: path.split('.').pop(), title: `Download ${name}` });

// ---------- short sounds
function key({ name, seconds }, path, play) {
  const box = make('div', { className: 'key' });
  let timer;
  const button = make('button', { type: 'button', textContent: name });
  button.onclick = () => {
    ready();
    play();
    box.classList.add('on');
    clearTimeout(timer);
    timer = setTimeout(() => box.classList.remove('on'), seconds * 1000);
  };
  box.append(button, file(path, name));
  return box;
}

document
  .getElementById('stings')
  .append(...STINGS.map((s) => key(s, `music/files/${s.id}.mp3`, () => music.sting(s.id))));

for (const group of new Set(effects.map((e) => e.group)))
  document
    .getElementById('groups')
    .append(
      make('h3', { textContent: group }),
      make(
        'div',
        { className: 'keys' },
        ...effects
          .filter((e) => e.group === group)
          .map((e) => key(e, `sounds/files/${e.id}.wav`, () => e.play(e.id === 'jump-scare' ? loudKit : kit))),
      ),
    );

// ---------- songs
let playing = null;
function stop() {
  music.stop();
  playing?.box.classList.remove('on');
  if (playing) playing.button.textContent = 'Play';
  playing = null;
}

for (const [id, song] of Object.entries(SONGS)) {
  const box = make('div', { className: 'song' });
  const button = make('button', { type: 'button', textContent: 'Play' });
  button.setAttribute('aria-label', `Play or stop ${song.name}`);
  const top = Math.max(...song.parts.map((p) => p.from));
  const speed = make('input', { type: 'range', min: 60, max: 190, value: song.bpm });
  const level = make('input', {
    type: 'range',
    min: 0,
    max: top,
    value: song.bar ? Math.min(2, top) : Math.min(1, top),
  });
  const settings = () => ({ bpm: +speed.value, level: +level.value });
  const turn = make('div', { className: 'turn' });
  const slider = (label, input, text) => {
    const out = make('output', { textContent: text(input.value) });
    input.oninput = () => {
      out.textContent = text(input.value);
      if (playing?.id === id) music.play(id, settings());
    };
    turn.append(make('label', {}, label, input, out));
  };
  slider('Speed', speed, (v) => v);
  if (top) slider('Instruments', level, (v) => `${+v + 1} of ${top + 1}`);
  button.onclick = () => {
    ready();
    const again = playing?.id === id;
    stop();
    if (again) return;
    music.play(id, settings());
    playing = { id, box, button };
    box.classList.add('on');
    button.textContent = 'Stop';
  };
  box.append(
    button,
    make('strong', { textContent: song.name }),
    make(
      'div',
      { className: 'files' },
      file(`music/files/${id}.mp3`, song.name),
      file(`music/files/${id}.ogg`, song.name),
    ),
    turn,
  );
  document.getElementById(song.bar ? 'party' : 'songs').append(box);
}
