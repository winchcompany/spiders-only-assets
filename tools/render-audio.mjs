// Makes the files in music/files and sounds/files from the code.
// Needs playwright (for a browser that can play the code) and ffmpeg.
//   node tools/render-audio.mjs              everything
//   node tools/render-audio.mjs chase knock  only these
import { execFileSync } from 'node:child_process';
import { createReadStream, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const root = new URL('..', import.meta.url).pathname;
const server = createServer((request, response) => {
  const path = join(root, request.url.split('?')[0]);
  if (!existsSync(path)) return response.writeHead(404).end();
  response.setHeader('content-type', path.endsWith('.js') ? 'text/javascript' : 'text/html');
  createReadStream(path).pipe(response);
}).listen(0);
const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(`http://localhost:${server.address().port}/sounds.html`);

// In the page: play a recipe into memory, find its highest point, bring that to
// `peak`, and hand back a wav file as text.
await page.evaluate(() => {
  window.render = async (seconds, from, peak, write) => {
    const audio = new OfflineAudioContext(1, Math.ceil(seconds * 44100), 44100);
    await write(audio);
    const all = (await audio.startRendering()).getChannelData(0).slice(Math.round(from * 44100));
    const top = all.reduce((most, v) => Math.max(most, Math.abs(v)), 0);
    const bytes = new DataView(new ArrayBuffer(44 + all.length * 2));
    const text = (at, s) => [...s].forEach((c, i) => bytes.setUint8(at + i, c.charCodeAt(0)));
    text(0, 'RIFF');
    bytes.setUint32(4, 36 + all.length * 2, true);
    text(8, 'WAVEfmt ');
    [
      [16, 16, 4],
      [20, 1, 2],
      [22, 1, 2],
      [24, 44100, 4],
      [28, 88200, 4],
      [32, 2, 2],
      [34, 16, 2],
    ].forEach(([at, v, size]) => (size === 4 ? bytes.setUint32(at, v, true) : bytes.setUint16(at, v, true)));
    text(36, 'data');
    bytes.setUint32(40, all.length * 2, true);
    all.forEach((v, i) => bytes.setInt16(44 + i * 2, (v / top) * peak * 32767, true));
    const array = new Uint8Array(bytes.buffer);
    let out = '';
    for (let i = 0; i < array.length; i += 32768) out += String.fromCharCode(...array.subarray(i, i + 32768));
    return { top, wav: btoa(out) };
  };
});

const report = (name, { top, wav }, path) => {
  writeFileSync(path, Buffer.from(wav, 'base64'));
  console.log(name.padEnd(22), 'loudest point as played:', top.toFixed(3));
};

const only = process.argv.slice(2);
const wanted = (id) => !only.length || only.includes(id);
for (const dir of ['music/files', 'sounds/files']) {
  if (!only.length) rmSync(root + dir, { recursive: true, force: true });
  mkdirSync(root + dir, { recursive: true });
}

const effects = await page.evaluate(async () => (await import('/sounds/effects.js')).effects.map((e) => e.id));
for (const id of effects.filter(wanted)) {
  const made = await page.evaluate(async (id) => {
    const { effects } = await import('/sounds/effects.js');
    const { soundKit } = await import('/sounds/kit.js');
    const effect = effects.find((e) => e.id === id);
    return render(effect.seconds, 0, 0.7, (audio) => effect.play(soundKit(audio, audio.destination)));
  }, id);
  report(id, made, `${root}sounds/files/${id}.wav`);
}

// Songs are played twice and the second round is kept, so the end still rings into
// the start and the file loops.
const pieces = await page.evaluate(async () => {
  const { SONGS, STINGS } = await import('/music/player.js');
  return [...Object.keys(SONGS).map((id) => ({ id, song: true })), ...STINGS];
});
for (const { id, song } of pieces.filter((piece) => wanted(piece.id))) {
  const made = await page.evaluate(
    async ({ id, song }) => {
      const { STINGS, loopSeconds, musicPlayer } = await import('/music/player.js');
      const round = song ? loopSeconds(id) : 0;
      const seconds = song ? round * 2 : STINGS.find((s) => s.id === id).seconds;
      return render(seconds, round, 0.7, (audio) => {
        const music = musicPlayer(audio, audio.destination);
        if (!song) return music.sting(id);
        const until = music.write(id, { level: 3 });
        until(4);
        for (let t = 3; t < seconds; t += 3)
          audio.suspend(t).then(() => {
            until(Math.min(seconds, t + 4));
            audio.resume();
          });
      });
    },
    { id, song },
  );
  const wav = join(tmpdir(), `${id}.wav`);
  report(id, made, wav);
  const convert = (...how) =>
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', wav, '-map_metadata', '-1', ...how]);
  convert(
    '-b:a',
    song ? '96k' : '160k',
    '-metadata',
    `title=${id}`,
    '-metadata',
    'copyright=CC BY 4.0, spidersonly.com',
    `${root}music/files/${id}.mp3`,
  );
  if (song) convert('-c:a', 'libvorbis', '-q:a', '5', `${root}music/files/${id}.ogg`);
  rmSync(wav);
}

await browser.close();
server.close();
