// The look: big pixels, corners that wobble, few colors.
// Every model uses this one material. It isn't tied to any scene, so you can
// swap `material` for a MeshStandardMaterial and the models still work.
import * as T from 'three';

// What the shader needs to know about the picture. Call `update` once a frame.
export const view = {
  eye: { value: new T.Vector3(0, 0, 10) },
  grid: { value: new T.Vector2(320, 240) },
};

const steady = { value: new T.Vector2(1e5, 1e5) };

/** Tell the shader where the camera is and how large the picture is. */
export function update(camera, width, height) {
  view.eye.value.setFromMatrixPosition(camera.matrixWorld);
  view.grid.value.set(width / 2, height / 2);
}

const vertexShader = `
uniform vec2 grid, rep;
varying vec2 vUv;
varying vec3 vWorld, vNormal;
void main() {
  vec4 world = modelMatrix * vec4(position, 1.);
  vWorld = world.xyz;
  vNormal = mat3(modelMatrix) * normal;
  vUv = uv * rep;
  vec4 p = projectionMatrix * viewMatrix * world;
  // Move every corner to the nearest pixel, like an old console did.
  if (p.w > .1) p.xy = floor(p.xy / p.w * grid + .5) / grid * p.w;
  gl_Position = p;
}`;

const fragmentShader = `
precision highp float;
uniform sampler2D map;
uniform vec3 eye, tint;
uniform float glow, gloss, rim, thin;
varying vec2 vUv;
varying vec3 vWorld, vNormal;

// A 4x4 Bayer pattern: which of 16 neighboring pixels goes first.
float bayer(vec2 p) {
  vec2 a = mod(floor(p), 4.), b = mod(a, 2.), c = floor(a / 2.);
  return (4. * mod(b.x * 2. + b.y * 3., 4.) + mod(c.x * 2. + c.y * 3., 4.)) / 16.;
}

vec3 lamp(vec3 n, vec3 dir, float wrap, vec3 color) {
  return (wrap + (1. - wrap) * max(dot(n, normalize(dir)), 0.)) * color;
}

void main() {
  vec4 texel = texture2D(map, vUv);
  if (texel.a < .5) discard;
  vec3 n = normalize(vNormal), toEye = normalize(eye - vWorld);
  // Fur and cloth are open meshes, so light the side that faces the camera.
  if (!gl_FrontFacing) n = -n;

  vec3 light = vec3(.2, .19, .24);
  light += lamp(n, vec3(-.6, .9, .7), .22, vec3(1.02, .86, .62)); // a warm lamp
  light += lamp(n, vec3(.9, .25, .2), .1, vec3(.3, .32, .52));    // a cold window
  light += .28 * abs(dot(n, toEye)) * vec3(1., .95, .85);          // a flashlight

  vec3 color = texel.rgb * tint * (light + glow);
  float shine = pow(max(dot(reflect(-toEye, n), normalize(vec3(-.6, .9, .7))), 0.), 18.);
  color += gloss * (shine * .8 + pow(abs(dot(n, toEye)), 22.) * .3) * vec3(1., .95, .82);
  color += rim * pow(1. - abs(dot(n, toEye)), 2.5) * vec3(.42, .4, .6);

  // 22 steps from dark to light, with the pattern hiding the edges between them.
  color = floor(color * 22. + bayer(gl_FragCoord.xy)) / 22.;
  gl_FragColor = vec4(color, 1. - thin);
}`;

/**
 * map    a texture from `texture()`
 * tint   multiplies the picture      glow   light of its own, over 1 for bulbs
 * gloss  how shiny                   rim    a pale edge, for fur and velvet
 * thin   0 to 1, how see-through     two    draw both sides
 * still  no wobble                   rep    repeat the picture [x, y]
 */
export const material = (map, o = {}) =>
  new T.ShaderMaterial({
    uniforms: {
      eye: view.eye,
      grid: o.still ? steady : view.grid,
      map: { value: map },
      rep: { value: new T.Vector2(...(o.rep || [1, 1])) },
      tint: { value: new T.Color(o.tint || '#ffffff') },
      glow: { value: o.glow || 0 },
      rim: { value: o.rim || 0 },
      gloss: { value: o.gloss || 0 },
      thin: { value: o.thin || 0 },
    },
    vertexShader,
    fragmentShader,
    transparent: !!o.thin,
    depthWrite: !o.thin,
    side: o.two ? T.DoubleSide : T.FrontSide,
  });

const powerOfTwo = (n) => (n & (n - 1)) === 0;

/** Paint a texture: draw(context, width, height) gets a 2D canvas. */
export function texture(width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d', { willReadFrequently: true }), width, height);
  const t = new T.CanvasTexture(canvas);
  t.magFilter = t.minFilter = T.NearestFilter;
  t.generateMipmaps = false;
  t.wrapS = t.wrapT = powerOfTwo(width) && powerOfTwo(height) ? T.RepeatWrapping : T.ClampToEdgeWrapping;
  return t;
}

/** Hard pixels up close, averaged ones far away, so nothing crawls. */
export function smooth(t) {
  t.generateMipmaps = true;
  t.minFilter = T.LinearMipmapLinearFilter;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}
