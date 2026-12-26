// Ruído 3D compartilhado pelos shaders da cena.
export const NOISE = /* glsl */ `
vec3 hash3(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.xxy + p.yxx) * p.zyx);
}
float noise3(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  vec3 w = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  #define CORNER(o) dot(hash3(i + o) * 2.0 - 1.0, f - o)
  return mix(
    mix(mix(CORNER(vec3(0,0,0)), CORNER(vec3(1,0,0)), w.x), mix(CORNER(vec3(0,1,0)), CORNER(vec3(1,1,0)), w.x), w.y),
    mix(mix(CORNER(vec3(0,0,1)), CORNER(vec3(1,0,1)), w.x), mix(CORNER(vec3(0,1,1)), CORNER(vec3(1,1,1)), w.x), w.y),
    w.z);
}
float fbm(vec3 p, int octaves) {
  float sum = 0.0;
  float amplitude = 0.5;
  for (int i = 0; i < octaves; i++) {
    sum += amplitude * noise3(p);
    p = p * 2.03 + 17.1;
    amplitude *= 0.5;
  }
  return sum;
}
`
