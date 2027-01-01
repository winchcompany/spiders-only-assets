// Makes the .glb files in models/files from the code. Needs playwright, for a browser to draw in.
//   node tools/render-models.mjs
import { createReadStream, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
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
page.on('pageerror', (error) => console.error(error.message));
page.on('console', (m) => ['error', 'warning'].includes(m.type()) && console.error(m.text()));
await page.goto(`http://localhost:${server.address().port}/index.html`);

rmSync(`${root}models/files`, { recursive: true, force: true });
mkdirSync(`${root}models/files`, { recursive: true });
const ids = await page.evaluate(async () => (await import('/site/models.js')).MODELS.map((m) => m.id));
for (const id of ids) {
  const text = await page.evaluate(async (id) => {
    const { MODELS } = await import('/site/models.js');
    const { toGlb } = await import('/lib/export.js');
    const { buildSpider } = await import('/models/spider/spider.js');
    const { walk } = await import('/models/spider/walk.js');
    let model;
    if (id === 'spider') {
      model = buildSpider();
      walk(model.body, 0); // puts the feet down
    } else {
      model = (await import(`/${MODELS.find((m) => m.id === id).files[0]}`)).build();
      model.animate?.(0);
    }
    const array = new Uint8Array(await toGlb(model));
    let out = '';
    for (let i = 0; i < array.length; i += 32768) out += String.fromCharCode(...array.subarray(i, i + 32768));
    return btoa(out);
  }, id);
  const bytes = Buffer.from(text, 'base64');
  writeFileSync(`${root}models/files/${id}.glb`, bytes);
  console.log(id.padEnd(18), `${Math.round(bytes.length / 1024)} KB`);
}
await browser.close();
server.close();
