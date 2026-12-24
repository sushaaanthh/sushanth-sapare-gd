import React, { memo, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { KintsugiSeam } from "./KintsugiSeam";

interface KintsugiPreloaderProps {
  onComplete: () => void;
}

const DISPLAY_FONT = "'Big Shoulders Display', sans-serif";

// Cinematic sequence timing (seconds)
const T_EARTH_FADE_END = 1.5;
const T_ROTATE_END = 4.0;
const T_TRANSFORM_END = 5.5;
const T_ASSEMBLE_END = 7.3;
const T_HOLD_END = 8.2;
const T_MORPH_END = 9.8;

const SPHERE_VS = `
  attribute vec2 aPos;
  void main() {
    gl_Position = vec4(aPos, 0.0, 1.0);
  }
`;

const SPHERE_FS = `
  precision highp float;

  uniform vec2 uResolution;
  uniform float uTime;
  uniform float uFadeIn;
  uniform float uFocus;
  uniform float uRotY;
  uniform float uFloatY;
  uniform float uRadius;
  uniform float uDissolve;
  uniform float uGlow;

  float hash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  vec3 hash33(vec3 p) {
    p = vec3(
      dot(p, vec3(127.1, 311.7, 74.7)),
      dot(p, vec3(269.5, 183.3, 246.1)),
      dot(p, vec3(113.5, 271.9, 124.6))
    );
    return fract(sin(p) * 43758.5453123);
  }

  float noise3(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);

    float n000 = hash31(i + vec3(0.0, 0.0, 0.0));
    float n100 = hash31(i + vec3(1.0, 0.0, 0.0));
    float n010 = hash31(i + vec3(0.0, 1.0, 0.0));
    float n110 = hash31(i + vec3(1.0, 1.0, 0.0));
    float n001 = hash31(i + vec3(0.0, 0.0, 1.0));
    float n101 = hash31(i + vec3(1.0, 0.0, 1.0));
    float n011 = hash31(i + vec3(0.0, 1.0, 1.0));
    float n111 = hash31(i + vec3(1.0, 1.0, 1.0));

    float nx00 = mix(n000, n100, f.x);
    float nx10 = mix(n010, n110, f.x);
    float nx01 = mix(n001, n101, f.x);
    float nx11 = mix(n011, n111, f.x);

    float nxy0 = mix(nx00, nx10, f.y);
    float nxy1 = mix(nx01, nx11, f.y);

    return mix(nxy0, nxy1, f.z);
  }

  float fbm3(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise3(p);
      p = p * 2.03 + vec3(17.1, 31.7, 11.3);
      a *= 0.5;
    }
    return v;
  }

  vec2 voronoiEdge(vec3 x) {
    vec3 n = floor(x);
    vec3 f = fract(x);

    float d1 = 8.0;
    float d2 = 8.0;
    float id = 0.0;

    for (int k = -1; k <= 1; k++) {
      for (int j = -1; j <= 1; j++) {
        for (int i = -1; i <= 1; i++) {
          vec3 g = vec3(float(i), float(j), float(k));
          vec3 o = hash33(n + g);
          vec3 r = g + (0.15 + 0.7 * o) - f;
          float d = length(r);
          if (d < d1) {
            d2 = d1;
            d1 = d;
            id = o.x;
          } else if (d < d2) {
            d2 = d;
          }
        }
      }
    }
    return vec2(d2 - d1, id);
  }

  mat3 rotY(float a) {
    float c = cos(a);
    float s = sin(a);
    return mat3(c, 0.0, s, 0.0, 1.0, 0.0, -s, 0.0, c);
  }

  mat3 rotX(float a) {
    float c = cos(a);
    float s = sin(a);
    return mat3(1.0, 0.0, 0.0, 0.0, c, -s, 0.0, s, c);
  }

  float kintsugiCrack(vec3 p) {
    vec3 warp = vec3(
      fbm3(p * 2.3 + vec3(1.2, 4.5, 2.8)) - 0.5,
      fbm3(p * 2.3 + vec3(7.1, 2.3, 9.4)) - 0.5,
      fbm3(p * 2.3 + vec3(3.6, 8.2, 5.1)) - 0.5
    );
    vec2 v1 = voronoiEdge(p * 2.15 + warp * 0.58);
    vec2 v2 = voronoiEdge(p * 4.35 + warp * 0.42 + vec3(12.4));
    float mainCrack = v1.x;
    float subCrack = v2.x * 1.45 + 0.012;
    return min(mainCrack, subCrack);
  }

  vec3 carraraMarble(vec3 p) {
    float w1 = fbm3(p * 1.85);
    float w2 = fbm3(p * 3.7 + vec3(w1 * 0.6));
    float cloud = smoothstep(0.30, 0.78, w1 * 0.65 + w2 * 0.35);

    float phase = (p.x * 2.2 + p.y * 1.4 + p.z * 1.8) + (w1 - 0.5) * 4.2 + (w2 - 0.5) * 1.9;
    float veinDist = abs(sin(phase * 1.55));
    float halo = exp(-veinDist * 6.5) * 0.42;
    float core = exp(-veinDist * 26.0) * 0.74;

    float finePhase = (p.x * 3.1 - p.y * 2.4 + p.z * 1.3) + (w2 - 0.5) * 3.4;
    float fineVein = exp(-abs(sin(finePhase * 2.0)) * 38.0) * 0.38;

    vec3 ivory = vec3(0.955, 0.942, 0.915);
    vec3 stoneCloud = vec3(0.835, 0.820, 0.795);
    vec3 veinGrey = vec3(0.45, 0.435, 0.415);

    vec3 col = mix(ivory, stoneCloud, cloud * 0.68);
    col = mix(col, veinGrey, clamp(halo + core + fineVein, 0.0, 0.88));
    return col;
  }

  void main() {
    float minDim = min(uResolution.x, uResolution.y);
    vec2 screenP = (gl_FragCoord.xy - 0.5 * uResolution) / minDim;

    vec3 ro = vec3(0.0, 0.0, 3.2);
    vec3 rd = normalize(vec3(screenP * 1.45, -1.0));
    vec3 center = vec3(0.0, uFloatY, 0.0);

    // Subtle studio drop shadow onto the white marble gallery floor beneath the floating sphere
    vec2 shadowP = screenP - vec2(0.025, -uRadius * 0.25 + uFloatY * 0.14);
    shadowP.y *= 1.85;
    float shadowDist = length(shadowP);
    float floorShadow = exp(-shadowDist * shadowDist * 18.0) * 0.16 * uFadeIn * uFocus * (1.0 - uDissolve);

    vec3 oc = ro - center;
    float b = dot(oc, rd);
    float c = dot(oc, oc) - uRadius * uRadius;
    float h = b * b - c;

    if (h < 0.0) {
      gl_FragColor = vec4(0.24, 0.20, 0.14, floorShadow);
      return;
    }

    float t = -b - sqrt(h);
    vec3 hitPos = ro + rd * t;
    vec3 N = normalize(hitPos - center);
    vec3 V = normalize(ro - hitPos);

    float edgeAA = smoothstep(0.0, 0.065, dot(N, V));

    mat3 objRot = rotX(0.24) * rotY(uRotY);
    vec3 localP = objRot * N;

    float crackDist = kintsugiCrack(localP);
    float plateNoise = fbm3(localP * 4.5 + vec3(5.2));

    // Progressive fracture-first dissolution
    float dissolveThreshold = clamp(crackDist * 1.45 + plateNoise * 0.22, 0.0, 1.0);
    if (uDissolve > 0.001 && uDissolve > dissolveThreshold) {
      gl_FragColor = vec4(0.24, 0.20, 0.14, floorShadow);
      return;
    }

    float eps = 0.014;
    float gx = kintsugiCrack(localP + vec3(eps, 0.0, 0.0)) - crackDist;
    float gy = kintsugiCrack(localP + vec3(0.0, eps, 0.0)) - crackDist;
    float gz = kintsugiCrack(localP + vec3(0.0, 0.0, eps)) - crackDist;
    vec3 crackGradLocal = vec3(gx, gy, gz) / eps;
    vec3 crackGradWorld = rotY(-uRotY) * rotX(-0.24) * crackGradLocal;

    // Gold fractures emerge progressively as the sphere comes into focus
    float crackFocusReveal = smoothstep(0.16, 0.92, uFocus);
    float goldMask = (1.0 - smoothstep(0.022, 0.058, crackDist)) * crackFocusReveal;
    float lipShadow = (1.0 - smoothstep(0.04, 0.10, crackDist)) * (1.0 - goldMask) * crackFocusReveal;

    vec3 marbleN = normalize(N - crackGradWorld * lipShadow * 0.26);
    vec3 goldN = normalize(N + crackGradWorld * goldMask * 0.14);

    // Bright studio gallery lighting for clean 3D separation on white marble
    vec3 L1 = normalize(vec3(-0.68, 0.62, 0.72));
    vec3 L2 = normalize(vec3(0.75, -0.40, 0.45));

    vec3 marbleAlbedo = carraraMarble(localP);
    float diff1 = max(dot(marbleN, L1), 0.0);
    float diff2 = max(dot(marbleN, L2), 0.0);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.8);

    vec3 H1m = normalize(L1 + V);
    float marbleSpec = pow(max(dot(marbleN, H1m), 0.0), 48.0) * 0.22;

    vec3 ambientTint = vec3(0.74, 0.71, 0.66);
    vec3 marbleLit = marbleAlbedo * (ambientTint * 0.44 + vec3(1.0, 0.99, 0.97) * diff1 * 0.70 + vec3(0.84, 0.80, 0.73) * diff2 * 0.16)
      + vec3(1.0, 0.99, 0.96) * marbleSpec
      - vec3(0.18, 0.16, 0.14) * fresnel * (0.36 * uFocus);

    // Gradually materialize dimensional shading out of luminous Carrara white
    marbleLit = mix(vec3(0.965, 0.952, 0.925), marbleLit, 0.32 + 0.68 * uFocus);
    marbleLit *= (1.0 - lipShadow * 0.44);

    // Rich metallic champagne gold inside cracks
    vec3 H1g = normalize(L1 + V);
    vec3 H2g = normalize(L2 + V);
    float specGold1 = pow(max(dot(goldN, H1g), 0.0), 76.0);
    float specGold2 = pow(max(dot(goldN, H2g), 0.0), 34.0);
    float goldFresnel = pow(1.0 - max(dot(goldN, V), 0.0), 2.2);

    vec3 goldBase = vec3(0.76, 0.55, 0.17);
    vec3 goldDark = vec3(0.28, 0.18, 0.04);
    vec3 goldBright = vec3(1.0, 0.93, 0.68);

    vec3 goldLit = mix(goldDark, goldBase, 0.30 + 0.70 * max(dot(goldN, L1), 0.0))
      + goldBright * (specGold1 * 1.35 + specGold2 * 0.42)
      + vec3(0.92, 0.76, 0.38) * goldFresnel * 0.35
      + vec3(0.90, 0.68, 0.22) * (0.06 + uGlow * 0.38);

    vec3 sphereCol = mix(marbleLit, goldLit, goldMask);

    if (uDissolve > 0.001) {
      float edgeBand = 1.0 - smoothstep(0.0, 0.09, dissolveThreshold - uDissolve);
      sphereCol = mix(sphereCol, vec3(0.92, 0.68, 0.20), edgeBand * 0.88);
    }

    // Exact Porter-Duff OVER compositing of sphere over subtle floor shadow (zero black rim)
    float sphereAlpha = edgeAA * uFadeIn;
    float shadowContrib = floorShadow * (1.0 - sphereAlpha);
    float outAlpha = sphereAlpha + shadowContrib;
    vec3 shadowCol = vec3(0.24, 0.20, 0.14);
    vec3 outRgb = (sphereCol * sphereAlpha + shadowCol * shadowContrib) / max(outAlpha, 0.0001);
    gl_FragColor = vec4(clamp(outRgb, 0.0, 1.0), clamp(outAlpha, 0.0, 1.0));
  }
`;

const PARTICLE_VS = `
  precision highp float;

  attribute vec3 aStartPos;
  attribute vec3 aTargetPos;
  attribute float aCrackOrder;
  attribute vec4 aSeed;

  uniform vec2 uResolution;
  uniform float uDpr;
  uniform float uTime;
  uniform float uRotY;
  uniform float uFloatY;
  uniform float uTransform;
  uniform float uAssemble;
  uniform float uVisibility;

  varying float vAlpha;
  varying float vSparkle;
  varying float vShade;
  varying float vAngle;
  varying float vTilt;
  varying float vShape;

  mat3 rotY(float a) {
    float c = cos(a);
    float s = sin(a);
    return mat3(c, 0.0, s, 0.0, 1.0, 0.0, -s, 0.0, c);
  }

  mat3 rotX(float a) {
    float c = cos(a);
    float s = sin(a);
    return mat3(1.0, 0.0, 0.0, 0.0, c, -s, 0.0, s, c);
  }

  float easeInOutCubic(float t) {
    return t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0;
  }

  void main() {
    float releaseStart = aCrackOrder * 0.56;
    float localRelease = clamp((uTransform - releaseStart) / 0.44, 0.0, 1.0);
    float releaseEase = easeInOutCubic(localRelease);

    vec3 worldSphere = rotY(-uRotY) * rotX(-0.24) * aStartPos + vec3(0.0, uFloatY, 0.0);

    float swirlAngle = releaseEase * (1.85 + aSeed.y * 1.45) + uAssemble * 0.85;
    float radialExpand = sin(releaseEase * 3.14159265 * 0.68) * (0.28 + aSeed.y * 0.62);
    vec3 swirlDir = normalize(worldSphere + vec3(0.001, 0.002, 0.001));
    vec3 swirled = rotY(swirlAngle) * (worldSphere + swirlDir * radialExpand);
    swirled.y += sin(uTime * 1.6 + aSeed.w * 6.28) * 0.07 * releaseEase * (1.0 - uAssemble);
    swirled.z += cos(uTime * 1.4 + aSeed.z * 6.28) * 0.08 * releaseEase * (1.0 - uAssemble);

    float assembleLocal = clamp((uAssemble - aSeed.z * 0.24) / 0.76, 0.0, 1.0);
    float assembleEase = easeInOutCubic(assembleLocal);

    vec3 pos = mix(swirled, aTargetPos, assembleEase);
    pos.z += sin(assembleEase * 3.14159265) * (0.22 * (aSeed.y - 0.3));

    float minDim = min(uResolution.x, uResolution.y);
    float dz = max(0.6, 3.2 - pos.z);
    vec2 p = pos.xy / (dz * 1.45);
    vec2 clip = (p * minDim * 2.0) / uResolution;

    gl_Position = vec4(clip, clamp((dz - 0.5) / 8.0, -0.9, 0.9), 1.0);

    float depthScale = 3.2 / dz;
    float mobileScale = uResolution.x < 640.0 ? 0.88 : 1.0;
    // Skewed curve keeps most particles fine and delicate with sparse larger 3D shards
    float sizeCurve = pow(aSeed.x, 1.85);
    float accentBoost = aSeed.x > 0.93 ? 1.32 : 1.0;
    float cssSize = (1.15 + sizeCurve * 2.55) * accentBoost;
    gl_PointSize = clamp(cssSize * depthScale * uDpr * mobileScale * (1.0 - assembleEase * 0.22), 1.3, 10.5);

    float appear = smoothstep(0.02, 0.26, localRelease);
    vAlpha = appear * uVisibility;

    // Individual fragment tumble & studio reflection angle
    float rotSpeed = (aSeed.y - 0.45) * 4.2 + (aSeed.z > 0.5 ? 1.1 : -1.1);
    vAngle = aSeed.w * 6.28318 + uTime * rotSpeed * (1.0 - assembleEase * 0.5);
    vTilt = sin(uTime * (1.8 + aSeed.y * 2.4) + aSeed.z * 12.56);
    vSparkle = 0.5 + 0.5 * pow(max(0.0, cos(vAngle * 1.5 + vTilt)), 2.0);
    vShade = aSeed.z;
    vShape = aSeed.x;
  }
`;

// 3D faceted metallic gold shards & fragments tuned for rich contrast on white Carrara marble
const PARTICLE_FS = `
  precision highp float;

  varying float vAlpha;
  varying float vSparkle;
  varying float vShade;
  varying float vAngle;
  varying float vTilt;
  varying float vShape;

  void main() {
    if (vAlpha <= 0.01) discard;

    vec2 raw = (gl_PointCoord - vec2(0.5)) * 2.0;
    float c = cos(vAngle);
    float s = sin(vAngle);
    vec2 p = vec2(raw.x * c - raw.y * s, raw.x * s + raw.y * c);

    // Distinct non-spherical fragment silhouettes: elongated shards, broken plates, faceted nuggets
    float d;
    if (vShape < 0.42) {
      // Irregular elongated gold shard
      vec2 sp = vec2(p.x * 1.65, p.y * 0.85);
      float cut1 = abs(sp.x * 0.88 + sp.y * 0.48);
      float cut2 = abs(sp.x * 0.42 - sp.y * 0.91);
      float asym = (sp.x * 0.25 + sp.y * 0.18) * (vShade - 0.5);
      d = max(cut1, cut2) + asym;
    } else if (vShape < 0.78) {
      // Angular asymmetric metallic flake
      float p1 = abs(p.x * 0.94 + p.y * 0.34);
      float p2 = abs(p.x * 0.30 - p.y * 0.95);
      float p3 = abs(p.x * 0.72 - p.y * 0.69) * (0.88 + vShade * 0.28);
      d = max(max(p1, p2), p3);
    } else {
      // Chunky 3D faceted gold nugget
      float hex1 = abs(p.x);
      float hex2 = abs(p.x * 0.5 + p.y * 0.866);
      float hex3 = abs(p.x * 0.5 - p.y * 0.866);
      d = max(max(hex1, hex2), hex3) * (0.95 + 0.12 * vTilt);
    }

    if (d > 0.88) discard;
    float alphaEdge = smoothstep(0.88, 0.68, d);

    // 3D faceted bevel normal across fragment surface for realistic metallic light catching
    vec3 fragN = normalize(vec3(
      p.x * 1.2 + vTilt * 0.45,
      p.y * 1.2 - vTilt * 0.35,
      0.85 - d * 0.35
    ));
    vec3 lightDir = normalize(vec3(-0.68, 0.62, 0.74));
    vec3 viewDir = vec3(0.0, 0.0, 1.0);
    vec3 halfVec = normalize(lightDir + viewDir);

    float ndotl = max(dot(fragN, lightDir), 0.0);
    float spec = pow(max(dot(fragN, halfVec), 0.0), 36.0) * (0.55 + 0.45 * vSparkle);

    // Saturated metallic gold material: deep bronze shadow -> warm champagne gold -> polished gold highlight
    vec3 bronzeShadow = vec3(0.30, 0.18, 0.03);
    vec3 deepGold = vec3(0.66, 0.46, 0.11);
    vec3 richChampagne = mix(vec3(0.84, 0.64, 0.19), vec3(0.92, 0.73, 0.26), vShade);
    vec3 polishedHighlight = vec3(1.0, 0.89, 0.50);

    vec3 baseGold = mix(deepGold, richChampagne, smoothstep(0.15, 0.88, ndotl));
    vec3 col = mix(bronzeShadow, baseGold, 0.36 + 0.64 * ndotl);
    col = mix(col, polishedHighlight, clamp(spec * 0.95, 0.0, 0.90));

    // Subtle dark bronze bevel rim for crisp 3D edge separation against white marble
    float bevelRim = smoothstep(0.62, 0.86, d);
    col = mix(col, bronzeShadow, bevelRim * 0.36);

    gl_FragColor = vec4(col, clamp(alphaEdge * vAlpha * 0.96, 0.0, 1.0));
  }
`;

function hash3JS(x: number, y: number, z: number): [number, number, number] {
  const s1 = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453123;
  const s2 = Math.sin(x * 269.5 + y * 183.3 + z * 246.1) * 43758.5453123;
  const s3 = Math.sin(x * 113.5 + y * 271.9 + z * 124.6) * 43758.5453123;
  return [s1 - Math.floor(s1), s2 - Math.floor(s2), s3 - Math.floor(s3)];
}

function voronoiEdgeJS(px: number, py: number, pz: number): number {
  const nx = Math.floor(px);
  const ny = Math.floor(py);
  const nz = Math.floor(pz);
  const fx = px - nx;
  const fy = py - ny;
  const fz = pz - nz;

  let d1 = 8.0;
  let d2 = 8.0;

  for (let k = -1; k <= 1; k++) {
    for (let j = -1; j <= 1; j++) {
      for (let i = -1; i <= 1; i++) {
        const [ox, oy, oz] = hash3JS(nx + i, ny + j, nz + k);
        const rx = i + (0.15 + 0.7 * ox) - fx;
        const ry = j + (0.15 + 0.7 * oy) - fy;
        const rz = k + (0.15 + 0.7 * oz) - fz;
        const d = Math.hypot(rx, ry, rz);
        if (d < d1) {
          d2 = d1;
          d1 = d;
        } else if (d < d2) {
          d2 = d;
        }
      }
    }
  }
  return d2 - d1;
}

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(
  gl: WebGLRenderingContext,
  vsSource: string,
  fsSource: string
): WebGLProgram | null {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSource);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSource);
  if (!vs || !fs) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    return null;
  }
  const prog = gl.createProgram();
  if (!prog) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return null;
  }
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    gl.deleteProgram(prog);
    return null;
  }
  return prog;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export const KintsugiPreloader: React.FC<KintsugiPreloaderProps> = memo(
  ({ onComplete }) => {
    const prefersReducedMotion = useReducedMotion();
    const overlayRef = useRef<HTMLDivElement>(null);
    const backdropRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const titleWrapRef = useRef<HTMLDivElement>(null);

    const line1Ref = useRef<HTMLDivElement>(null);
    const line1SolidRef = useRef<HTMLSpanElement>(null);
    const line1HeroRef = useRef<HTMLSpanElement>(null);

    const line2Ref = useRef<HTMLDivElement>(null);
    const line2SolidRef = useRef<HTMLSpanElement>(null);
    const line2OutlineRef = useRef<HTMLSpanElement>(null);

    const [useFallback, setUseFallback] = useState(false);

    const onCompleteRef = useRef(onComplete);
    onCompleteRef.current = onComplete;

    useEffect(() => {
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      // Hard safety timeout so a stalled WebGL context or throttled rAF never blocks page access
      const safetyTimer = window.setTimeout(() => {
        onCompleteRef.current();
      }, 11500);
      return () => {
        window.clearTimeout(safetyTimer);
        document.body.style.overflow = prevOverflow;
      };
    }, []);

    // Simplified short transition for prefers-reduced-motion
    useEffect(() => {
      if (!prefersReducedMotion) return;
      const overlay = overlayRef.current;
      const titleWrap = titleWrapRef.current;

      if (titleWrap) {
        titleWrap.style.opacity = "1";
        titleWrap.style.transform = "scale(1)";
      }

      const fadeTimer = window.setTimeout(() => {
        if (overlay) {
          overlay.style.pointerEvents = "none";
          overlay.style.transition = "opacity 0.55s ease-out";
          overlay.style.opacity = "0";
        }
      }, 420);

      const doneTimer = window.setTimeout(() => {
        onCompleteRef.current();
      }, 1000);

      return () => {
        window.clearTimeout(fadeTimer);
        window.clearTimeout(doneTimer);
      };
    }, [prefersReducedMotion]);

    // Shared helper to apply FLIP morph from centered preloader lines -> real Hero heading boxes
    const applyMorphFrame = (morphEase: number) => {
      const l1 = line1Ref.current;
      const l2 = line2Ref.current;
      if (!l1 || !l2) return;

      const heroLine1 = document.querySelector<HTMLElement>('[data-hero-line="1"]');
      const heroLine2 = document.querySelector<HTMLElement>('[data-hero-line="2"]');

      if (!heroLine1 || !heroLine2 || morphEase <= 0.0001) {
        l1.style.transform = "";
        l2.style.transform = "";
        return;
      }

      // Measure un-transformed natural layout centers by temporarily reading offset or subtracting current transform
      // Note: layout-parent center is invariant if we measure without transform OR use titleWrap's stable centered layout!
      // Reading natural layout box via a quick transform clear during morph read is batched before write.
      l1.style.transform = "";
      l2.style.transform = "";

      const s1 = l1.getBoundingClientRect();
      const s2 = l2.getBoundingClientRect();
      const e1 = heroLine1.getBoundingClientRect();
      const e2 = heroLine2.getBoundingClientRect();

      if (s1.width && e1.width) {
        const dx1 = (e1.left + e1.width * 0.5) - (s1.left + s1.width * 0.5);
        const dy1 = (e1.top + e1.height * 0.5) - (s1.top + s1.height * 0.5);
        const sc1 = lerp(1, e1.width / s1.width, morphEase);
        l1.style.transform = `translate3d(${(dx1 * morphEase).toFixed(2)}px, ${(dy1 * morphEase).toFixed(2)}px, 0) scale(${sc1.toFixed(4)})`;
      }

      if (s2.width && e2.width) {
        const dx2 = (e2.left + e2.width * 0.5) - (s2.left + s2.width * 0.5);
        const dy2 = (e2.top + e2.height * 0.5) - (s2.top + s2.height * 0.5);
        const sc2 = lerp(1, e2.width / s2.width, morphEase);
        l2.style.transform = `translate3d(${(dx2 * morphEase).toFixed(2)}px, ${(dy2 * morphEase).toFixed(2)}px, 0) scale(${sc2.toFixed(4)})`;
      }

      // Crossfade line 1 sculpture extrusion -> exact Hero solid gold styling
      const styleBlend = Math.max(0, Math.min(1, (morphEase - 0.1) / 0.8));
      if (line1SolidRef.current && line1HeroRef.current) {
        line1SolidRef.current.style.opacity = (1 - styleBlend).toFixed(3);
        line1HeroRef.current.style.opacity = styleBlend.toFixed(3);
      }

      // Crossfade line 2 solid 3D gold -> exact Hero sculpted gold outline
      if (line2SolidRef.current && line2OutlineRef.current) {
        line2SolidRef.current.style.opacity = (1 - styleBlend).toFixed(3);
        line2OutlineRef.current.style.opacity = styleBlend.toFixed(3);
      }
    };

    // Main WebGL Kintsugi Earth -> Particle -> 3D Typography -> Morph to Hero
    useEffect(() => {
      if (prefersReducedMotion) return;

      const canvas = canvasRef.current;
      if (!canvas) {
        setUseFallback(true);
        return;
      }

      const gl =
        canvas.getContext("webgl", {
          alpha: true,
          premultipliedAlpha: false,
          antialias: true,
          powerPreference: "high-performance",
        }) ||
        (canvas.getContext("experimental-webgl", {
          alpha: true,
          premultipliedAlpha: false,
          antialias: true,
        }) as WebGLRenderingContext | null);

      if (!gl) {
        setUseFallback(true);
        return;
      }

      const sphereProg = createProgram(gl, SPHERE_VS, SPHERE_FS);
      const particleProg = createProgram(gl, PARTICLE_VS, PARTICLE_FS);
      if (!sphereProg || !particleProg) {
        if (sphereProg) gl.deleteProgram(sphereProg);
        if (particleProg) gl.deleteProgram(particleProg);
        setUseFallback(true);
        return;
      }

      const isMobile = window.innerWidth < 768;
      const particleCount = isMobile ? 2800 : 5600;
      const sphereRadius = isMobile ? 0.78 : 0.88;

      let dpr = Math.min(isMobile ? 1.75 : 2, window.devicePixelRatio || 1);
      let viewW = window.innerWidth;
      let viewH = window.innerHeight;

      const resize = () => {
        dpr = Math.min(isMobile ? 1.75 : 2, window.devicePixelRatio || 1);
        viewW = window.innerWidth;
        viewH = window.innerHeight;
        canvas.width = Math.floor(viewW * dpr);
        canvas.height = Math.floor(viewH * dpr);
        canvas.style.width = `${viewW}px`;
        canvas.style.height = `${viewH}px`;
        gl.viewport(0, 0, canvas.width, canvas.height);
      };
      resize();

      const quadBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
        gl.STATIC_DRAW
      );

      const startData = new Float32Array(particleCount * 3);
      const crackOrderData = new Float32Array(particleCount);
      const seedData = new Float32Array(particleCount * 4);
      const targetData = new Float32Array(particleCount * 3);

      const candidateTotal = particleCount * 2;
      const candidates: Array<{
        x: number;
        y: number;
        z: number;
        crack: number;
        score: number;
      }> = [];

      const goldenAngle = Math.PI * (3 - Math.sqrt(5));
      for (let i = 0; i < candidateTotal; i++) {
        const y = 1 - (i / (candidateTotal - 1)) * 2;
        const r = Math.sqrt(Math.max(0, 1 - y * y));
        const theta = goldenAngle * i;
        const x = Math.cos(theta) * r;
        const z = Math.sin(theta) * r;

        const c1 = voronoiEdgeJS(x * 2.15, y * 2.15, z * 2.15);
        const c2 = voronoiEdgeJS(x * 4.35 + 12.4, y * 4.35 + 12.4, z * 4.35 + 12.4) * 1.45 + 0.012;
        const crack = Math.min(c1, c2);

        const jitter = (Math.sin(i * 19.37) * 0.5 + 0.5) * 0.25;
        const score = crack < 0.075 ? crack * 0.35 + jitter * 0.2 : crack + jitter;
        candidates.push({ x, y, z, crack, score });
      }

      candidates.sort((a, b) => a.score - b.score);

      for (let i = 0; i < particleCount; i++) {
        const pickIdx = i < particleCount * 0.5 ? i : Math.floor((i / particleCount) * (candidateTotal - 1));
        const pt = candidates[pickIdx];
        startData[i * 3] = pt.x * sphereRadius;
        startData[i * 3 + 1] = pt.y * sphereRadius;
        startData[i * 3 + 2] = pt.z * sphereRadius;

        crackOrderData[i] = Math.min(1, pt.crack * 2.2);

        seedData[i * 4] = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
        seedData[i * 4 + 1] = Math.abs(Math.sin(i * 78.233) * 19341.123) % 1;
        seedData[i * 4 + 2] = Math.abs(Math.sin(i * 45.164) * 28411.771) % 1;
        seedData[i * 4 + 3] = Math.abs(Math.sin(i * 93.989) * 15239.317) % 1;
      }

      for (let i = 0; i < particleCount; i++) {
        targetData[i * 3] = (seedData[i * 4] - 0.5) * 1.8;
        targetData[i * 3 + 1] = (seedData[i * 4 + 1] - 0.5) * 0.8;
        targetData[i * 3 + 2] = (seedData[i * 4 + 2] - 0.5) * 0.14;
      }

      const startBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, startBuf);
      gl.bufferData(gl.ARRAY_BUFFER, startData, gl.STATIC_DRAW);

      const crackBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, crackBuf);
      gl.bufferData(gl.ARRAY_BUFFER, crackOrderData, gl.STATIC_DRAW);

      const seedBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, seedBuf);
      gl.bufferData(gl.ARRAY_BUFFER, seedData, gl.STATIC_DRAW);

      const targetBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, targetBuf);
      gl.bufferData(gl.ARRAY_BUFFER, targetData, gl.DYNAMIC_DRAW);

      let disposed = false;

      const populateTypographyTargets = () => {
        if (disposed || !line1Ref.current || !line2Ref.current) return;

        // Measure natural centered boxes cleanly before morph transform
        const prevT1 = line1Ref.current.style.transform;
        const prevT2 = line2Ref.current.style.transform;
        line1Ref.current.style.transform = "";
        line2Ref.current.style.transform = "";

        const r1 = line1Ref.current.getBoundingClientRect();
        const r2 = line2Ref.current.getBoundingClientRect();

        line1Ref.current.style.transform = prevT1;
        line2Ref.current.style.transform = prevT2;

        if (!r1.width || !r2.width) return;

        const off = document.createElement("canvas");
        off.width = Math.max(300, Math.floor(viewW));
        off.height = Math.max(200, Math.floor(viewH));
        const octx = off.getContext("2d");
        if (!octx) return;

        const style1 = window.getComputedStyle(line1Ref.current);
        const style2 = window.getComputedStyle(line2Ref.current);

        octx.clearRect(0, 0, off.width, off.height);
        octx.fillStyle = "#ffffff";
        octx.textAlign = "center";
        octx.textBaseline = "middle";

        octx.font = `${style1.fontWeight || "900"} ${style1.fontSize} ${DISPLAY_FONT}`;
        octx.fillText("SUSHANTH", r1.left + r1.width * 0.5, r1.top + r1.height * 0.52);

        octx.font = `${style2.fontWeight || "900"} ${style2.fontSize} ${DISPLAY_FONT}`;
        octx.fillText("SAPARE", r2.left + r2.width * 0.5, r2.top + r2.height * 0.52);

        const img = octx.getImageData(0, 0, off.width, off.height).data;
        const hits: Array<[number, number]> = [];
        const step = viewW < 640 ? 2 : 3;

        for (let py = 0; py < off.height; py += step) {
          const row = py * off.width * 4;
          for (let px = 0; px < off.width; px += step) {
            if (img[row + px * 4 + 3] > 110) {
              hits.push([px, py]);
            }
          }
        }

        if (hits.length === 0) return;

        const minDim = Math.min(viewW, viewH);
        const dz = 3.2;

        for (let i = 0; i < particleCount; i++) {
          const hIdx =
            Math.floor(((i + seedData[i * 4] * 0.99) / particleCount) * hits.length) %
            hits.length;
          const [px, py] = hits[hIdx];

          const pNormX = (px - 0.5 * viewW) / minDim;
          const pNormY = (0.5 * viewH - py) / minDim;

          targetData[i * 3] = pNormX * dz * 1.45;
          targetData[i * 3 + 1] = pNormY * dz * 1.45;
          targetData[i * 3 + 2] = (seedData[i * 4 + 2] - 0.5) * 0.14;
        }

        gl.bindBuffer(gl.ARRAY_BUFFER, targetBuf);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, targetData);
      };

      const waitForFont = async () => {
        try {
          if (document.fonts) {
            await Promise.race([
              document.fonts.load(`900 110px "Big Shoulders Display"`),
              new Promise((res) => window.setTimeout(res, 2200)),
            ]);
          }
        } catch {
          // Proceed cleanly
        }
        populateTypographyTargets();
      };
      waitForFont();

      const sPosLoc = gl.getAttribLocation(sphereProg, "aPos");
      const sU = {
        res: gl.getUniformLocation(sphereProg, "uResolution"),
        time: gl.getUniformLocation(sphereProg, "uTime"),
        fadeIn: gl.getUniformLocation(sphereProg, "uFadeIn"),
        focus: gl.getUniformLocation(sphereProg, "uFocus"),
        rotY: gl.getUniformLocation(sphereProg, "uRotY"),
        floatY: gl.getUniformLocation(sphereProg, "uFloatY"),
        radius: gl.getUniformLocation(sphereProg, "uRadius"),
        dissolve: gl.getUniformLocation(sphereProg, "uDissolve"),
        glow: gl.getUniformLocation(sphereProg, "uGlow"),
      };

      const pLoc = {
        start: gl.getAttribLocation(particleProg, "aStartPos"),
        target: gl.getAttribLocation(particleProg, "aTargetPos"),
        crack: gl.getAttribLocation(particleProg, "aCrackOrder"),
        seed: gl.getAttribLocation(particleProg, "aSeed"),
      };
      const pU = {
        res: gl.getUniformLocation(particleProg, "uResolution"),
        dpr: gl.getUniformLocation(particleProg, "uDpr"),
        time: gl.getUniformLocation(particleProg, "uTime"),
        rotY: gl.getUniformLocation(particleProg, "uRotY"),
        floatY: gl.getUniformLocation(particleProg, "uFloatY"),
        transform: gl.getUniformLocation(particleProg, "uTransform"),
        assemble: gl.getUniformLocation(particleProg, "uAssemble"),
        vis: gl.getUniformLocation(particleProg, "uVisibility"),
      };

      const handleResize = () => {
        resize();
        populateTypographyTargets();
      };
      window.addEventListener("resize", handleResize);

      const handleContextLost = (e: Event) => {
        e.preventDefault();
        setUseFallback(true);
      };
      canvas.addEventListener("webglcontextlost", handleContextLost);

      const startTime = performance.now();
      let rafId = 0;
      let finished = false;

      const smoothstep = (edge0: number, edge1: number, x: number) => {
        const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
        return t * t * (3 - 2 * t);
      };

      const easeInOutQuint = (t: number) =>
        t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2;

      const render = (now: number) => {
        if (disposed) return;

        const elapsed = (now - startTime) / 1000;

        const fadeIn = smoothstep(0.0, T_EARTH_FADE_END, elapsed);
        const focus = smoothstep(0.05, T_EARTH_FADE_END + 0.25, elapsed);
        const rotY = elapsed * 0.36;
        const floatY = Math.sin(elapsed * 1.05) * 0.045;

        // Soft white-marble blur-to-focus entrance on the WebGL canvas
        const entranceBlur = (1.0 - focus) * 16.0;
        canvas.style.filter =
          entranceBlur > 0.08 ? `blur(${entranceBlur.toFixed(2)}px)` : "none";

        const glow = smoothstep(T_ROTATE_END - 0.6, T_ROTATE_END + 0.4, elapsed);
        const dissolve = smoothstep(T_ROTATE_END, T_TRANSFORM_END, elapsed);
        const transform = smoothstep(T_ROTATE_END - 0.15, T_TRANSFORM_END + 0.35, elapsed);
        const assemble = smoothstep(T_TRANSFORM_END - 0.2, T_ASSEMBLE_END, elapsed);

        const particleFadeOut =
          1.0 - smoothstep(T_ASSEMBLE_END - 0.75, T_HOLD_END - 0.2, elapsed);
        const particleVis =
          smoothstep(T_ROTATE_END - 0.15, T_ROTATE_END + 0.3, elapsed) * particleFadeOut;

        const titleReveal = smoothstep(T_ASSEMBLE_END - 0.95, T_ASSEMBLE_END + 0.05, elapsed);
        const morphLinear = Math.max(
          0,
          Math.min(1, (elapsed - T_HOLD_END) / (T_MORPH_END - T_HOLD_END))
        );
        const morphEase = easeInOutQuint(morphLinear);

        if (titleWrapRef.current) {
          titleWrapRef.current.style.opacity = titleReveal.toFixed(4);
          const introScale = morphEase > 0 ? 1 : 0.97 + titleReveal * 0.03;
          titleWrapRef.current.style.transform = `scale(${introScale.toFixed(4)})`;
          titleWrapRef.current.style.setProperty(
            "--sheen-pos",
            `${(18 + smoothstep(T_ASSEMBLE_END - 0.4, T_HOLD_END, elapsed) * 65).toFixed(2)}%`
          );
        }

        // Morph SUSHANTH and SAPARE independently into the real Hero heading coordinates
        applyMorphFrame(morphEase);

        // Reveal the underlying marble Hero world smoothly as the typography glides into place
        if (backdropRef.current) {
          const backdropOpacity = 1.0 - smoothstep(T_HOLD_END + 0.1, T_MORPH_END - 0.12, elapsed);
          backdropRef.current.style.opacity = backdropOpacity.toFixed(4);
        }
        if (overlayRef.current && elapsed >= T_HOLD_END + 0.35) {
          overlayRef.current.style.pointerEvents = "none";
        }

        // Transparent WebGL clear over the real Carrara marble backdrop
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);

        if (dissolve < 0.999) {
          gl.enable(gl.BLEND);
          gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

          gl.useProgram(sphereProg);
          gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
          gl.enableVertexAttribArray(sPosLoc);
          gl.vertexAttribPointer(sPosLoc, 2, gl.FLOAT, false, 0, 0);

          gl.uniform2f(sU.res, canvas.width, canvas.height);
          gl.uniform1f(sU.time, elapsed);
          gl.uniform1f(sU.fadeIn, fadeIn);
          gl.uniform1f(sU.focus, focus);
          gl.uniform1f(sU.rotY, rotY);
          gl.uniform1f(sU.floatY, floatY);
          gl.uniform1f(sU.radius, sphereRadius);
          gl.uniform1f(sU.dissolve, dissolve);
          gl.uniform1f(sU.glow, glow);

          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }

        if (particleVis > 0.005) {
          gl.enable(gl.BLEND);
          gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

          gl.useProgram(particleProg);

          gl.bindBuffer(gl.ARRAY_BUFFER, startBuf);
          gl.enableVertexAttribArray(pLoc.start);
          gl.vertexAttribPointer(pLoc.start, 3, gl.FLOAT, false, 0, 0);

          gl.bindBuffer(gl.ARRAY_BUFFER, targetBuf);
          gl.enableVertexAttribArray(pLoc.target);
          gl.vertexAttribPointer(pLoc.target, 3, gl.FLOAT, false, 0, 0);

          gl.bindBuffer(gl.ARRAY_BUFFER, crackBuf);
          gl.enableVertexAttribArray(pLoc.crack);
          gl.vertexAttribPointer(pLoc.crack, 1, gl.FLOAT, false, 0, 0);

          gl.bindBuffer(gl.ARRAY_BUFFER, seedBuf);
          gl.enableVertexAttribArray(pLoc.seed);
          gl.vertexAttribPointer(pLoc.seed, 4, gl.FLOAT, false, 0, 0);

          gl.uniform2f(pU.res, canvas.width, canvas.height);
          gl.uniform1f(pU.dpr, dpr);
          gl.uniform1f(pU.time, elapsed);
          gl.uniform1f(pU.rotY, rotY);
          gl.uniform1f(pU.floatY, floatY);
          gl.uniform1f(pU.transform, transform);
          gl.uniform1f(pU.assemble, assemble);
          gl.uniform1f(pU.vis, particleVis);

          gl.drawArrays(gl.POINTS, 0, particleCount);
        }

        if (elapsed >= T_MORPH_END) {
          if (!finished) {
            finished = true;
            onCompleteRef.current();
          }
          return;
        }

        rafId = requestAnimationFrame(render);
      };

      rafId = requestAnimationFrame(render);

      return () => {
        disposed = true;
        cancelAnimationFrame(rafId);
        window.removeEventListener("resize", handleResize);
        canvas.removeEventListener("webglcontextlost", handleContextLost);
        gl.deleteBuffer(quadBuf);
        gl.deleteBuffer(startBuf);
        gl.deleteBuffer(crackBuf);
        gl.deleteBuffer(seedBuf);
        gl.deleteBuffer(targetBuf);
        gl.deleteProgram(sphereProg);
        gl.deleteProgram(particleProg);
      };
    }, [prefersReducedMotion]);

    // Graceful CSS/Morph fallback if WebGL is unavailable
    useEffect(() => {
      if (!useFallback || prefersReducedMotion) return;
      const titleWrap = titleWrapRef.current;
      const backdrop = backdropRef.current;
      const overlay = overlayRef.current;
      let rafId = 0;

      if (titleWrap) {
        titleWrap.style.transition = "opacity 0.9s ease-out, transform 0.9s ease-out";
        titleWrap.style.opacity = "1";
        titleWrap.style.transform = "scale(1)";
      }

      const morphStart = window.setTimeout(() => {
        if (overlay) overlay.style.pointerEvents = "none";
        const t0 = performance.now();
        const dur = 1400;

        const step = (now: number) => {
          const p = Math.min(1, (now - t0) / dur);
          const ease = p < 0.5 ? 16 * p * p * p * p * p : 1 - Math.pow(-2 * p + 2, 5) / 2;
          applyMorphFrame(ease);
          if (backdrop) {
            backdrop.style.opacity = (1 - ease).toFixed(4);
          }
          if (p < 1) {
            rafId = requestAnimationFrame(step);
          } else {
            onCompleteRef.current();
          }
        };
        rafId = requestAnimationFrame(step);
      }, 1500);

      return () => {
        window.clearTimeout(morphStart);
        cancelAnimationFrame(rafId);
      };
    }, [useFallback, prefersReducedMotion]);

    return (
      <div
        ref={overlayRef}
        aria-hidden="true"
        className="fixed inset-0 z-[10002] flex items-center justify-center overflow-hidden select-none"
      >
        {/* White Carrara Marble & Kintsugi Gallery Environment matching the portfolio */}
        <div
          ref={backdropRef}
          aria-hidden="true"
          className="absolute inset-0 marble-hero"
        >
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "radial-gradient(ellipse 68vw 58vh at 50% 48%, rgba(196, 158, 78, 0.10) 0%, transparent 68%)",
            }}
          />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage:
                "linear-gradient(rgba(138,116,74,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(138,116,74,0.035) 1px, transparent 1px)",
              backgroundSize: "88px 88px",
            }}
          />
          <KintsugiSeam
            variant="hero"
            className="absolute inset-0 w-full h-full opacity-55"
          />
        </div>

        {/* Transparent WebGL stage for Kintsugi Earth + metallic gold particles */}
        {!prefersReducedMotion && !useFallback && (
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="absolute inset-0 w-full h-full block pointer-events-none z-[1]"
          />
        )}

        {/* Sculpted 3D Metallic Champagne Gold Typography Centerpiece -> Morphs into Hero */}
        <div
          ref={titleWrapRef}
          className="relative z-10 flex flex-col items-center justify-center text-center px-6 pointer-events-none"
          style={{
            opacity: 0,
            transform: "scale(0.97)",
          }}
        >
          <div
            ref={line1Ref}
            className="relative inline-block font-black leading-[0.86] tracking-tighter will-change-transform"
            style={{
              fontFamily: DISPLAY_FONT,
              fontSize: "clamp(4.1rem, 15.5vw, 10.5rem)",
            }}
          >
            {/* Preloader 3D metallic sculpture (fades gracefully into Hero solid gold styling during morph) */}
            <span ref={line1SolidRef} className="preloader-gold-sculpture block">
              SUSHANTH
            </span>
            {/* Exact Hero solid 3D gold layer matching ChromaticText solid styling */}
            <span
              ref={line1HeroRef}
              aria-hidden="true"
              className="chromatic-text block !absolute inset-0"
              data-variant="solid"
              style={{ opacity: 0 }}
            >
              <span className="gold-3d-extrude">SUSHANTH</span>
              <span className="chromatic-text__base">SUSHANTH</span>
            </span>
          </div>

          <div
            ref={line2Ref}
            className="relative inline-block font-black leading-[0.86] tracking-tighter mt-1 sm:mt-2 will-change-transform"
            style={{
              fontFamily: DISPLAY_FONT,
              fontSize: "clamp(4.1rem, 15.5vw, 10.5rem)",
            }}
          >
            {/* Preloader solid 3D gold SAPARE */}
            <span ref={line2SolidRef} className="preloader-gold-sculpture block">
              SAPARE
            </span>
            {/* Exact Hero sculpted gold outline SAPARE crossfading in during morph */}
            <span
              ref={line2OutlineRef}
              aria-hidden="true"
              className="chromatic-text block !absolute inset-0"
              data-variant="outline"
              style={{ opacity: 0 }}
            >
              <span className="gold-3d-extrude">SAPARE</span>
              <span className="gold-3d-rim">SAPARE</span>
              <span className="chromatic-text__base">SAPARE</span>
            </span>
          </div>
        </div>
      </div>
    );
  }
);

KintsugiPreloader.displayName = "KintsugiPreloader";

export default KintsugiPreloader;
