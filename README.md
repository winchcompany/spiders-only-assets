# Spiders Only, made in code

The 3D models, sounds and music of [Spiders Only](https://spidersonly.com/), a word game about jumping spiders in a dark house. There are no model files, pictures or recordings behind them: every shape, texture, sound and note is JavaScript.

![A jumping spider and some of its things](site/picture.png)

## Look and listen

You need nothing but a browser and any small web server:

```
npx serve
```

or `python3 -m http.server`. Then open the address it prints.

- `index.html` shows every model on a turntable, next to its code.
- `sounds.html` plays every sound and song, and has the finished files.

## Use a model

Every model is one file with a `build()` that returns a three.js group.

```js
import { buildSpider } from './models/spider/spider.js';
import { walk } from './models/spider/walk.js';
import { build as strawHat } from './models/wearables/straw-hat.js';
import { dress } from './lib/wearing.js';
import { update } from './lib/look.js';

const spider = buildSpider({ color: '#c4502e', marking: 4 });
dress(spider, strawHat(), 'hat');
scene.add(spider);

function frame(t) {
  spider.position.z -= 0.05;
  walk(spider.body, t); // the feet stay where they stand until it's their turn
  update(camera, width, height);
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
```

Models that move have `animate(t)`, with the time in milliseconds.

## What's here

| Folder | What's in it |
| --- | --- |
| `models/spider` | The spider: body, fur, 28 markings, stockings, and how it walks |
| `models/wearables` | 18 things it can wear |
| `models/room` | 9 things from the house |
| `lib` | The tools: shapes, painted textures, the retro shader |
| `sounds` | 31 sounds, and the kit they're made with |
| `music` | Four songs, six short ones, and the band that plays them |
| `site` | The two pages |
| `tools` | Turns the sound code into files |

The walk follows measurements of real jumping spiders: [Hao et al., 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6935789/) and [Shamble et al., 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5524487/).

## License

**Models, sounds and code: free for anything, no credit needed.** Everything outside of the folders `music` and `vendor` is [CC0](LICENSE).

**Music: free for anything, with credit.** Everything in `music` is [CC BY 4.0](music/LICENSE). Write something like:

> Music from Spiders Only (https://spidersonly.com), CC BY 4.0

`vendor` has [three.js](https://threejs.org) r128, which is [MIT](vendor/three.LICENSE.txt).

Not included: the name Spiders Only, its logo, its other characters, and the game itself. Please don't present your project as Spiders Only, or as made by us.

Made with three.js and Claude Code.
