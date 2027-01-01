// The page with the models: a list, a turntable, and the code of what's on it.
import * as T from 'three';
import { MODELS } from './models.js';
import { buildSpider } from '../models/spider/spider.js';
import { MARKINGS } from '../models/spider/markings.js';
import { LEGWEAR } from '../models/spider/stockings.js';
import { walk } from '../models/spider/walk.js';
import { dress } from '../lib/wearing.js';
import { material, texture, update } from '../lib/look.js';

const $ = (id) => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)');

// ---------- the stage
const canvas = $('view');
const renderer = new T.WebGLRenderer({ canvas, antialias: false });
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(32, 1, 0.1, 500);
scene.background = new T.Color('#1e1a28');
const turntable = new T.Group();
scene.add(turntable);

// a spotted rug, so you can see that the feet don't slide
const rug = new T.Mesh(
  new T.CircleGeometry(1, 40),
  material(
    texture(128, 128, (x) => {
      x.fillStyle = '#4a3a5e';
      x.fillRect(0, 0, 128, 128);
      x.fillStyle = '#5a4870';
      for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) x.fillRect(i * 16 + (j % 2) * 8, j * 16, 5, 5);
    }),
  ),
);
rug.rotation.x = -Math.PI / 2;
turntable.add(rug);

const look = { around: 0.5, up: 0.28, away: 1, center: new T.Vector3(), size: 4 };
let shown = null; // { model, spider, animate }
let picked = MODELS[0];
let options = {};
let turned = false;

function frameIt(object) {
  const box = new T.Box3().setFromObject(object);
  const size = box.getSize(new T.Vector3());
  box.getCenter(look.center);
  look.size = Math.hypot(size.x, size.y, size.z) / 2;
  rug.position.set(look.center.x, box.min.y - 0.02, look.center.z);
  rug.scale.setScalar(Math.max(size.x, size.z) * 0.72 * (object.body && options.walking ? 1.15 : 1));
}

function dispose(object) {
  object.traverse((o) => o.geometry?.dispose());
}

async function show() {
  const wanted = picked;
  const module = wanted.id === 'spider' ? null : await import(`../${wanted.files[0]}`);
  if (wanted !== picked) return;
  if (shown) {
    turntable.remove(shown.model);
    dispose(shown.model);
  }
  let model;
  let spider = null;
  let item = null;
  if (module) item = module.build();
  if (!module || (module.slot && options.spider)) {
    spider = model = buildSpider(module ? { color: '#3b3440', second: '#c9b6a0' } : options);
    // walk() needs one step to put the feet down
    walk(spider.body, 0);
    if (item) dress(spider, item, module.slot);
  } else model = item;
  turntable.add(model);
  shown = { model, spider, animate: item?.animate || model.animate };
  model.updateMatrixWorld(true);
  frameIt(model);
  if (!turned) Object.assign(look, startView(module));
}

// Spiders look away from us in 3D: their face is at -z. Furniture faces +z.
const startView = (module) => ({
  around: !module || module.slot === 'hat' ? 0.55 : module.slot ? 2.4 : Math.PI - 0.6,
  up: 0.3,
  away: 1,
});

// ---------- options
const field = (label, input) => {
  const l = document.createElement('label');
  l.append(label, input);
  if (input.type === 'checkbox') l.prepend(input);
  $('options').append(l);
};
const choice = (label, key, names) => {
  const select = document.createElement('select');
  names.forEach((name, i) => select.add(new Option(name, i)));
  select.value = options[key];
  select.onchange = () => change(key, +select.value);
  field(label, select);
};
const color = (label, key) => {
  const input = Object.assign(document.createElement('input'), { type: 'color', value: options[key] });
  input.oninput = () => change(key, input.value);
  field(label, input);
};
const check = (label, key) => {
  const input = Object.assign(document.createElement('input'), { type: 'checkbox', checked: options[key] });
  input.onchange = () => change(key, input.checked);
  field(label, input);
};

function change(key, value) {
  options[key] = value;
  if (key === 'spider' || key === 'walking') show();
  else shown.spider.paint(options);
}

function drawOptions() {
  $('options').replaceChildren();
  if (picked.id === 'spider') {
    options = {
      color: '#c4502e',
      second: '#e8d9ba',
      mouth: '#2fb8a0',
      marking: 0,
      legwear: 0,
      eyes: 0,
      walking: true,
    };
    color('Fur', 'color');
    color('Second color', 'second');
    color('Mouth', 'mouth');
    choice(
      'Marking',
      'marking',
      MARKINGS.map(([name]) => name),
    );
    choice(
      'Legs',
      'legwear',
      LEGWEAR.map(([name]) => name),
    );
    choice('Eyes', 'eyes', ['Shiny', 'Grumpy', 'Slit', 'Sleepy', 'Ringed', 'Starry', 'Heart']);
    check('Walk', 'walking');
  } else if (picked.group === 'Things to wear') {
    options = { spider: true };
    check('On the spider', 'spider');
  } else options = {};
}

// ---------- the code
const escaped = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
const TOKENS =
  /(\/\*[\s\S]*?\*\/|\/\/[^\n]*)|('(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`)|\b(const|let|return|function|export|import|from|for|of|if|else|new|while|async|await|break|continue)\b|(?<![\w$.])(\d*\.?\d+(?:e-?\d+)?)\b/g;
const colored = (source) => {
  let html = '';
  let at = 0;
  for (const m of source.matchAll(TOKENS)) {
    html += escaped(source.slice(at, m.index));
    html += `<span class="${m[1] ? 'c' : m[2] ? 's' : m[3] ? 'k' : 'n'}">${escaped(m[0])}</span>`;
    at = m.index + m[0].length;
  }
  return html + escaped(source.slice(at));
};

async function openFile(path) {
  for (const b of $('files').children) b.setAttribute('aria-selected', b.dataset.path === path);
  const answer = await fetch(path);
  const source = await answer.text();
  if ($('files').querySelector('[aria-selected=true]')?.dataset.path !== path) return;
  $('code').innerHTML = answer.ok ? colored(source) : "The code didn't load. Try again in a moment.";
  $('code').scrollTo(0, 0);
}

function drawFiles() {
  $('files').replaceChildren(
    ...picked.files.map((path) => {
      const b = Object.assign(document.createElement('button'), {
        type: 'button',
        textContent: path.split('/').pop(),
      });
      b.dataset.path = path;
      b.setAttribute('role', 'tab');
      b.onclick = () => openFile(path);
      return b;
    }),
  );
  openFile(picked.files[0]);
}

// ---------- the .glb, with the colors you picked
$('glb').onclick = async () => {
  const button = $('glb');
  const { title, id } = picked;
  button.disabled = true;
  try {
    const { toGlb } = await import('../lib/export.js');
    const file = new Blob([await toGlb(shown.model)], { type: 'model/gltf-binary' });
    const a = Object.assign(document.createElement('a'), {
      href: URL.createObjectURL(file),
      download: `${id}.glb`,
    });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  } catch (error) {
    console.error(error);
    button.textContent = `The ${title.toLowerCase()} didn't save. Try again`;
  }
  button.disabled = false;
};

// ---------- the list
for (const group of new Set(MODELS.map((m) => m.group))) {
  $('list').append(Object.assign(document.createElement('h2'), { textContent: group }));
  for (const m of MODELS.filter((one) => one.group === group))
    $('list').append(Object.assign(document.createElement('a'), { href: `#${m.id}`, textContent: m.title }));
}

function open() {
  picked = MODELS.find((m) => m.id === location.hash.slice(1)) || MODELS[0];
  for (const a of $('list').querySelectorAll('a')) {
    const here = a.hash === `#${picked.id}`;
    if (here) a.setAttribute('aria-current', 'true');
    else a.removeAttribute('aria-current');
    // sideways only, or the page would jump on a phone
    if (here && $('list').scrollWidth > $('list').clientWidth)
      $('list').scrollTo({ left: a.offsetLeft - $('list').clientWidth / 2 + a.offsetWidth / 2 });
  }
  $('glb').textContent = 'Save as .glb';
  document.title = `${picked.title} · Made in code`;
  turned = false;
  drawOptions();
  drawFiles();
  show();
}
addEventListener('hashchange', open);

// ---------- turning it
const fingers = new Map();
let pinch = 0;
const nearer = (k) => (look.away = Math.min(1.8, Math.max(0.4, look.away * k)));
canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId);
  fingers.set(e.pointerId, e);
  pinch = 0;
  turned = true;
  $('hint').hidden = true;
};
canvas.onpointermove = (e) => {
  const before = fingers.get(e.pointerId);
  if (!before) return;
  if (fingers.size === 1) {
    look.around -= (e.clientX - before.clientX) * 0.009;
    look.up = Math.min(1.45, Math.max(-0.35, look.up + (e.clientY - before.clientY) * 0.007));
  }
  fingers.set(e.pointerId, e);
  if (fingers.size === 2) {
    const [a, b] = [...fingers.values()];
    const wide = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
    if (pinch) nearer(pinch / wide);
    pinch = wide;
  }
};
canvas.onpointerup = canvas.onpointercancel = (e) => fingers.delete(e.pointerId);
canvas.addEventListener('wheel', (e) => (e.preventDefault(), nearer(Math.exp(e.deltaY * 0.001))), {
  passive: false,
});

// ---------- every frame
// how many screen pixels make one of ours: smaller ones on a phone
const PIXEL = innerWidth < 600 ? 1.4 : 2;
let before = 0;
function frame(t) {
  requestAnimationFrame(frame);
  const seconds = Math.min(0.05, (t - before) / 1000);
  before = t;
  const { clientWidth, clientHeight } = canvas;
  const [w, h] = [Math.ceil(clientWidth / PIXEL), Math.ceil(clientHeight / PIXEL)];
  if (!w || !h || !shown) return;
  if (canvas.width !== w || canvas.height !== h) renderer.setSize(w, h, false);

  if (!turned && !calm.matches) look.around += seconds * 0.35;
  shown.animate?.(t);
  if (shown.spider) {
    // the spider walks in a circle, and the rug stays under it
    const { model } = shown;
    if (options.walking && !calm.matches) {
      const speed = 4;
      const radius = look.size * 0.42;
      shown.way = (shown.way || 0) + (speed / radius) * seconds;
      model.position.set(
        look.center.x + Math.sin(shown.way) * radius,
        0,
        look.center.z + Math.cos(shown.way) * radius,
      );
      model.body.rotation.y = shown.way - Math.PI / 2;
    }
    walk(model.body, t);
  }

  camera.aspect = clientWidth / clientHeight;
  const half = Math.tan((camera.fov * Math.PI) / 360) * Math.min(1, camera.aspect);
  const away = ((look.size * (shown.spider && options.walking ? 1.12 : 0.95)) / half) * look.away;
  camera.position.set(
    look.center.x - Math.sin(look.around) * Math.cos(look.up) * away,
    look.center.y + Math.sin(look.up) * away,
    look.center.z - Math.cos(look.around) * Math.cos(look.up) * away,
  );
  camera.lookAt(look.center);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  update(camera, w, h);
  renderer.render(scene, camera);
}

open();
requestAnimationFrame(frame);
