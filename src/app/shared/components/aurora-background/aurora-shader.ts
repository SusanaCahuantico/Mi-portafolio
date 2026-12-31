export const VERTEX_SHADER = `
attribute vec2 position;

void main() {
  gl_Position = vec4(position, 0., 1.);
}`;

export const FRAGMENT_SHADER = `
precision highp float;
uniform float time;
uniform vec2 resolution;

const vec3 NIGHT = vec3(.045, .02, .085);
const vec3 VIOLET = vec3(.29, .08, .62);
const vec3 MAGENTA = vec3(.86, .13, .52);
const vec3 CORAL = vec3(1., .55, .36);

float random(vec2 point) {
  return fract(sin(dot(point, vec2(127.1, 311.7))) * 43758.5453);
}

float noise(vec2 point) {
  vec2 cell = floor(point), offset = fract(point);
  offset = offset * offset * (3. - 2. * offset);
  return mix(mix(random(cell), random(cell + vec2(1, 0)), offset.x),
             mix(random(cell + vec2(0, 1)), random(cell + vec2(1, 1)), offset.x), offset.y);
}

float clouds(vec2 point) {
  float value = 0., amplitude = .5;
  for (int i = 0; i < 4; i++) {
    value += amplitude * noise(point);
    point = point * 2.02 + 7.;
    amplitude *= .5;
  }
  return value;
}

void main() {
  vec2 uv = gl_FragCoord.xy / resolution;
  vec2 point = vec2(uv.x * resolution.x / resolution.y, uv.y) * 1.25;
  float drift = time * .06;
  vec2 warp = vec2(clouds(point + drift), clouds(point + vec2(4.2, 1.3) - drift));
  float density = clouds(point + 2.4 * warp + vec2(drift, -drift * .6));

  vec3 color = mix(NIGHT, VIOLET, smoothstep(.32, .62, density));
  color = mix(color, MAGENTA, smoothstep(.5, .78, density) * smoothstep(.3, .65, warp.x) * 1.1);
  color = mix(color, CORAL, smoothstep(.62, .86, density) * smoothstep(.42, .7, warp.y));

  float glow = exp(-pow((uv.y - .5) * 2.1, 2.))
             * (.55 + .45 * smoothstep(1., .1, abs(uv.x - .5) * 1.7));
  color = mix(NIGHT, color, glow);
  color += (random(gl_FragCoord.xy) - .5) * .018;
  gl_FragColor = vec4(color, 1.);
}`;
