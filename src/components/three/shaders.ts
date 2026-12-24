/**
 * Orbe de metal líquido do banner do hero: ocupa o lugar do sol, nas cores da paisagem.
 *
 * Vertex: esfera unitária deslocada por Simplex 3D com domain warping.
 *   Normais recalculadas por diferenças finitas (3 amostras) → sombreamento
 *   liso sem precisar de atributo `normal`.
 * Fragment: "estúdio" cromado procedural (softboxes, horizonte, faixas laterais) + Fresnel +
 *   especular Blinn-Phong, calculado em luminância e convertido na paleta do banner por
 *   `sunset()`. Sem texturas, sem loops, sem pós-processamento.
 *
 * Este arquivo não importa nada de propósito: scripts/banner/rasterize-banner.mjs o lê direto no
 * Node para assar o quadro parado do orbe no banner.webp.
 */

/**
 * Cena do orbe, a mesma ao vivo (liquid-metal-canvas.tsx) e no quadro parado do banner.webp.
 * Mudou algo aqui ou nos shaders? Rode `node scripts/banner/rasterize-banner.mjs`: sem isso, a
 * troca do quadro parado pela animação dá um salto.
 */
export const orbScene = {
  /**
   * Subdivisões da icosfera (~73k vértices por quadro). `detail + 1` não pode ser múltiplo de 3:
   * aí um vértice cai na diagonal (1,1,1), onde o simplex empata e a normal quebra em t = 0.
   */
  detail: 34,
  camera: { fov: 32, distance: 6 },
  /** Raio base ÷ lado do palco. Com a deformação, a silhueta média fica do tamanho do sol. */
  scale: 0.336,
  /** Deformação: mais que isso, as ondulações saem do aro do sol. */
  amplitude: 0.2,
  frequency: 0.95,
  /** Giro contínuo (rad/s). */
  spin: { x: 0.04, y: 0.11 },
  /** A animação parte deste instante, que é o quadro parado do banner (redondo e bem iluminado). */
  startTime: 39,
} as const;

// Simplex noise 3D — Ian McEwan, Ashima Arts / Stefan Gustavson (MIT).
const simplexNoise = /* glsl */ `
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);

  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);

  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);

  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;

  i = mod289(i);
  vec4 p = permute(permute(permute(
            i.z + vec4(0.0, i1.z, i2.z, 1.0))
          + i.y + vec4(0.0, i1.y, i2.y, 1.0))
          + i.x + vec4(0.0, i1.x, i2.x, 1.0));

  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;

  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);

  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);

  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);

  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);

  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));

  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;

  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);

  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x;
  p1 *= norm.y;
  p2 *= norm.z;
  p3 *= norm.w;

  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}
`;

export const liquidMetalVertexShader = /* glsl */ `
uniform float uTime;
uniform float uAmplitude;
uniform float uFrequency;
uniform float uScroll;
uniform vec3 uPointerDir;
uniform float uPointerStrength;

varying vec3 vNormalW;
varying vec3 vPosW;
varying float vDisp;
varying float vObjY;

${simplexNoise}

float displace(vec3 p) {
  float t = uTime * 0.16;
  float freq = uFrequency * (1.0 + uScroll * 0.35);

  // Domain warp: deixa o movimento "líquido" em vez de ondulado.
  float warp = snoise(p * freq * 0.55 + vec3(0.0, t * 0.8, t * 0.6));
  float n = snoise(p * freq + warp * 0.6 + vec3(t, -t * 0.5, 0.0));
  n += 0.13 * snoise(p * freq * 1.85 - vec3(0.0, t * 1.2, t * 0.3));

  float amplitude = uAmplitude + uScroll * 0.16;

  // Bojo magnético na direção do ponteiro (calculado em world space).
  vec3 dirW = normalize(mat3(modelMatrix) * p);
  float facing = max(dot(dirW, uPointerDir), 0.0);
  float bulge = pow(facing, 6.0) * uPointerStrength * 0.2;

  return n * amplitude + bulge;
}

void main() {
  vec3 p = normalize(position);

  vec3 helper = abs(p.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
  vec3 tangent = normalize(cross(p, helper));
  vec3 bitangent = normalize(cross(p, tangent));

  const float eps = 0.012;
  vec3 pa = normalize(p + tangent * eps);
  vec3 pb = normalize(p + bitangent * eps);

  float d0 = displace(p);
  vec3 P0 = p * (1.0 + d0);
  vec3 Pa = pa * (1.0 + displace(pa));
  vec3 Pb = pb * (1.0 + displace(pb));

  vec3 n = normalize(cross(Pa - P0, Pb - P0));
  if (dot(n, p) < 0.0) n = -n;

  vec4 world = modelMatrix * vec4(P0, 1.0);
  vPosW = world.xyz;
  vNormalW = normalize(mat3(modelMatrix) * n);
  vDisp = d0;
  vObjY = p.y;

  gl_Position = projectionMatrix * viewMatrix * world;
}
`;

export const liquidMetalFragmentShader = /* glsl */ `
uniform float uTime;
uniform vec3 uPointerDir;
uniform float uPointerStrength;

varying vec3 vNormalW;
varying vec3 vPosW;
varying float vDisp;
varying float vObjY;

// Paleta do banner (scripts/banner/build-banner.py), em sRGB: o metal reflete a paisagem.
const vec3 NAVY = vec3(0.145, 0.220, 0.420);
const vec3 EARTH = vec3(0.588, 0.259, 0.149);
const vec3 TERRACOTTA = vec3(0.796, 0.404, 0.251);
const vec3 CORAL = vec3(0.925, 0.584, 0.427);
const vec3 PEACH = vec3(0.976, 0.784, 0.635);
const vec3 CREAM = vec3(1.0, 0.969, 0.929);

// Luminância do cromado → cor. depth: quanto o reflexo aponta para baixo (ondas azuis).
vec3 sunset(float c, float depth) {
  vec3 color = mix(EARTH, NAVY, depth);
  color = mix(color, TERRACOTTA, smoothstep(0.02, 0.12, c));
  color = mix(color, CORAL, smoothstep(0.09, 0.30, c));
  color = mix(color, PEACH, smoothstep(0.28, 0.58, c));
  return mix(color, CREAM, smoothstep(0.55, 0.95, c));
}

// Estúdio cromado procedural (luminância).
float studio(vec3 r) {
  float y = r.y;
  float a = atan(r.x, r.z) + uTime * 0.045 + uPointerDir.x * uPointerStrength * 0.35;

  float sky = smoothstep(0.12, 0.9, y);
  float horizon = exp(-pow((y - 0.03) * 8.0, 2.0));
  float ground = smoothstep(0.02, -0.55, y);
  float strips = pow(max(cos(a * 2.0 + 0.7), 0.0), 22.0) * smoothstep(-0.3, 0.35, y);
  float side = pow(max(cos(a * 3.0 - 1.1), 0.0), 40.0) * smoothstep(0.6, -0.2, y) * 0.55;
  float ring = smoothstep(0.05, 0.0, abs(y - 0.6)) * 0.45;

  return 0.02 + sky * 0.82 + horizon * 0.7 + strips * 0.95 + side + ring - ground * 0.015;
}

void main() {
  vec3 N = normalize(vNormalW);
  vec3 V = normalize(cameraPosition - vPosW);
  float NdV = clamp(dot(N, V), 0.0, 1.0);
  vec3 R = reflect(-V, N);

  float env = studio(R);
  float fresnel = pow(1.0 - NdV, 4.0);

  vec3 L1 = normalize(vec3(-0.55, 0.8, 0.6));
  vec3 L2 = normalize(vec3(0.85, -0.15, 0.55));
  float spec = pow(max(dot(N, normalize(L1 + V)), 0.0), 240.0) * 1.5;
  spec += pow(max(dot(N, normalize(L2 + V)), 0.0), 80.0) * 0.35;

  float c = env * (0.5 + 0.5 * fresnel) + fresnel * 0.3 + spec;

  // Oclusão nos vales do deslocamento + base mais escura (peso visual).
  c *= mix(0.72, 1.0, smoothstep(-0.28, 0.2, vDisp));
  c *= mix(0.55, 1.0, smoothstep(-1.0, 0.35, vObjY));

  // Roll-off suave dos brancos (cromado sem estourar).
  c = c / (1.0 + c * 0.28);

  // Borda mais escura: recorta o orbe do céu claro do banner.
  c *= smoothstep(0.0, 0.12, NdV);

  // Dither anti-banding.
  float dither = (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;

  float depth = 0.85 * smoothstep(-0.28, -0.92, R.y);
  gl_FragColor = vec4(sunset(clamp(c, 0.0, 1.0), depth) + dither, 1.0);
}
`;
