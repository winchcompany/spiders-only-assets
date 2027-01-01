<p align="center"><a href="https://winch-company.github.io/spiders-only-assets/"><img src="brand/banner.png" alt="Spiders Only: 3D models, sounds and music made in code"></a></p>

<h3 align="center">
  <a href="https://winch-company.github.io/spiders-only-assets/">Turn the models</a> &nbsp;·&nbsp;
  <a href="https://winch-company.github.io/spiders-only-assets/sounds.html">Play the sounds</a> &nbsp;·&nbsp;
  <a href="https://spidersonly.com/">Play the game</a>
</h3>

[Spiders Only](https://spidersonly.com/) is a word game about jumping spiders in a dark house. These are its models, sounds and music. There are no model files or recordings behind them: every shape, texture, sound and note is JavaScript.

**Use them in anything, just [say where they're from](#license).** Spiders Only is published by The Winch Company LLC. © 2026 The Winch Company LLC or its licensors.

## The spider

<a href="models/spider/spider.js"><img src="site/walk.webp" width="800" alt="The jumping spider, walking"></a>

28 markings, 9 kinds of legs, 7 kinds of eyes, and any color you like. It puts every foot down by itself. The walk follows measurements of real jumping spiders: [Hao et al., 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6935789/) and [Shamble et al., 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5524487/).

## Things to wear

Press one to see its code.

<a href="models/wearables/straw-hat.js"><img src="site/tiles/straw-hat.webp" width="120" alt="Straw hat"></a>
<a href="models/wearables/mushroom.js"><img src="site/tiles/mushroom.webp" width="120" alt="Mushroom"></a>
<a href="models/wearables/knight-helmet.js"><img src="site/tiles/knight-helmet.webp" width="120" alt="Knight helmet"></a>
<a href="models/wearables/wizard-hat.js"><img src="site/tiles/wizard-hat.webp" width="120" alt="Wizard hat"></a>
<a href="models/wearables/crown.js"><img src="site/tiles/crown.webp" width="120" alt="Crown"></a>
<a href="models/wearables/disco-ball.js"><img src="site/tiles/disco-ball.webp" width="120" alt="Disco ball"></a>
<a href="models/wearables/propeller-cap.js"><img src="site/tiles/propeller-cap.webp" width="120" alt="Propeller cap"></a>
<a href="models/wearables/banana.js"><img src="site/tiles/banana.webp" width="120" alt="Banana"></a>
<a href="models/wearables/traffic-cone.js"><img src="site/tiles/traffic-cone.webp" width="120" alt="Traffic cone"></a>
<a href="models/wearables/flower.js"><img src="site/tiles/flower.webp" width="120" alt="Daisy"></a>
<a href="models/wearables/snail-shell.js"><img src="site/tiles/snail-shell.webp" width="120" alt="Snail shell"></a>
<a href="models/wearables/octopus.js"><img src="site/tiles/octopus.webp" width="120" alt="Octopus"></a>
<a href="models/wearables/jetpack.js"><img src="site/tiles/jetpack.webp" width="120" alt="Jetpack"></a>
<a href="models/wearables/wind-up-key.js"><img src="site/tiles/wind-up-key.webp" width="120" alt="Wind-up key"></a>
<a href="models/wearables/birthday-cake.js"><img src="site/tiles/birthday-cake.webp" width="120" alt="Birthday cake"></a>
<a href="models/wearables/lace-parasol.js"><img src="site/tiles/lace-parasol.webp" width="120" alt="Lace parasol"></a>
<a href="models/wearables/foraging-basket.js"><img src="site/tiles/foraging-basket.webp" width="120" alt="Foraging basket"></a>
<a href="models/wearables/fairy-wings.js"><img src="site/tiles/fairy-wings.webp" width="120" alt="Fairy wings"></a>

## Things from the house

<a href="models/room/television.js"><img src="site/tiles/television.webp" width="120" alt="Television"></a>
<a href="models/room/armchair.js"><img src="site/tiles/armchair.webp" width="120" alt="Armchair"></a>
<a href="models/room/table-lamp.js"><img src="site/tiles/table-lamp.webp" width="120" alt="Table lamp"></a>
<a href="models/room/glass-tank.js"><img src="site/tiles/glass-tank.webp" width="120" alt="Glass tank"></a>
<a href="models/room/snow-globe.js"><img src="site/tiles/snow-globe.webp" width="120" alt="Snow globe"></a>
<a href="models/room/telephone.js"><img src="site/tiles/telephone.webp" width="120" alt="Telephone"></a>
<a href="models/room/cactus.js"><img src="site/tiles/cactus.webp" width="120" alt="Cactus"></a>
<a href="models/room/piggy-bank.js"><img src="site/tiles/piggy-bank.webp" width="120" alt="Piggy bank"></a>
<a href="models/room/milk-well.js"><img src="site/tiles/milk-well.webp" width="120" alt="Milk well"></a>

**[The whole list](LIST.md)** has every model, sound and song with its file.

## Use a model in Blender, Unity or Godot

Take the `.glb` from [the list](LIST.md). Or open [the demo](https://winch-company.github.io/spiders-only-assets/), pick your colors, and press Save as .glb.

The shape and the painted textures come along. The big pixels and the walking don't, because those are code. We opened all 28 in Blender. Unity needs its free [glTFast](https://docs.unity3d.com/Packages/com.unity.cloud.gltfast@latest) package, and we haven't tried it there or in Godot.

## Use a model on a web page

Save [hello.html](examples/hello.html) and double-click it. That's a spider in a straw hat, walking in a circle, in one file with nothing to install. Change the color and go from there.

The part that matters:

```js
const spider = buildSpider({ color: '#c4502e', marking: 4 });
dress(spider, strawHat(), 'hat');
scene.add(spider);

// every frame: you move the spider, the feet follow
spider.position.z -= 0.05;
walk(spider.body, t);
update(camera, width, height);
```

Every model is one file with a `build()` that returns a [three.js](https://threejs.org) group. Models that move by themselves have `animate(t)`, with the time in milliseconds. The example loads from our demo page. For something you want to keep online, copy the files to your own site.

## Run all of it yourself

No build step. Download it, then start any small web server in the folder:

```
npx serve
```

or `python3 -m http.server`. Then open the address it prints.

## What's here

| Folder | What's in it |
| --- | --- |
| `models/spider` | The spider: body, fur, 28 markings, stockings, and how it walks |
| `models/wearables` | 18 things it can wear |
| `models/room` | 9 things from the house |
| `models/files` | All 28 as `.glb` |
| `examples` | One page to start from |
| `lib` | The tools: shapes, painted textures, the retro shader |
| `sounds` | 31 sounds, and the kit they're made with |
| `music` | 18 songs, six short ones, and the band that plays them |
| `site` | The two pages and the small pictures |
| `brand` | The logo and banner (not free, see below) |
| `tools` | Turns the code into `.glb`, `.wav` and `.mp3` files |

Curious how a spider gets typed? Read [how it's made](HOW-ITS-MADE.md). Found something broken, or made something with these? [Tell us](CONTRIBUTING.md).

## License

Copyright © 2026 The Winch Company LLC or its licensors.

**Models, sounds, music and code: use them in anything, also in things you sell, and say where they're from.** They're [CC BY 4.0](LICENSE). Put this line in your credits or next to your work, and mention it if you changed something:

```
From Spiders Only (https://spidersonly.com), CC BY 4.0
```

**Not yours to use: the name Spiders Only, its logo, and the folder [`brand`](brand/LICENSE).** The game itself and its other characters aren't in here. Please don't present your project as Spiders Only, or as made by us.

**Made by others:** [three.js](https://threejs.org) r128 is [MIT](vendor/three.LICENSE.txt), and the [VT323](https://fonts.google.com/specimen/VT323) font has the [Open Font License](vendor/vt323.LICENSE.txt). Both are in `vendor`.

Made with three.js and Claude Code.
