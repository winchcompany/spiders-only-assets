// Turns a model into a .glb file, which Blender, Unity, Godot and most other 3D tools open.
// The shape, the colors and the painted textures go along. The big pixels, the wobble
// and the walk don't: those are made by the shader and the code while it runs.
//
//   const file = await toGlb(build());          // an ArrayBuffer
import * as T from 'three';
import { GLTFExporter } from '../vendor/GLTFExporter.js';

const seeThrough = new Map();
/** Does this texture have holes in it? */
function hasHoles(map) {
  if (!seeThrough.has(map)) {
    const { width, height } = map.image;
    const dots = map.image.getContext('2d').getImageData(0, 0, width, height).data;
    seeThrough.set(
      map,
      dots.some((v, i) => i % 4 === 3 && v < 128),
    );
  }
  return seeThrough.get(map);
}

/** The nearest thing to our material that other tools know. */
function standard(ours) {
  const { map, rep, tint, glow, gloss, thin } = ours.uniforms;
  const picture = map.value.clone();
  picture.repeat.copy(rep.value);
  const color = tint.value.clone().convertSRGBToLinear();
  const made = new T.MeshStandardMaterial({
    map: picture,
    color,
    metalness: 0,
    roughness: Math.max(0.35, 0.95 - gloss.value * 0.5),
    side: ours.side,
    transparent: thin.value > 0,
    opacity: 1 - thin.value,
    alphaTest: thin.value === 0 && hasHoles(map.value) ? 0.5 : 0,
  });
  if (glow.value >= 0.4) {
    made.emissiveMap = picture;
    made.emissive = color.clone().multiplyScalar(Math.min(1, glow.value) ** 2.2);
  }
  return made;
}

export function toGlb(model) {
  const copy = model.clone();
  const done = new Map();
  const swap = (m) => {
    if (!done.has(m)) done.set(m, standard(m));
    return done.get(m);
  };
  copy.position.set(0, 0, 0);
  copy.traverse((o) => {
    if (o.material) o.material = Array.isArray(o.material) ? o.material.map(swap) : swap(o.material);
  });
  copy.updateMatrixWorld(true);
  const exporter = new GLTFExporter();
  // the credit travels inside the file
  exporter.register((writer) => ({
    afterParse: () => (writer.json.asset.copyright = 'Spiders Only, https://spidersonly.com, CC BY 4.0'),
  }));
  return new Promise((resolve) => exporter.parse(copy, resolve, { binary: true }));
}
