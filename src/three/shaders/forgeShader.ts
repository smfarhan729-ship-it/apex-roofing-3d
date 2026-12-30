import * as THREE from 'three';

export const forgeVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uRippleTime;
  uniform float uRippleAmp;
  uniform float uForgeActive;
  uniform float uWaveSpeed;

  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vNormalDir;
  varying float vWaveFront;
  varying float vBlend;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Distance from center origin for radial liquid material morph wave
    float dist = length(pos.xz * vec2(0.85, 1.05));
    float radius = uRippleTime * uWaveSpeed;

    // Smooth morph mask: 1.0 inside the sweeping wave, 0.0 outside
    float blend = smoothstep(radius + 0.35, radius - 0.35, dist);
    vBlend = blend;

    // Traveling crest peak right along the phase boundary
    float band = exp(-pow((dist - radius) * 2.6, 2.0));
    float idleWave = sin(pos.x * 3.8 + uTime * 2.0) * cos(pos.z * 3.1 - uTime * 1.4) * 0.015 * uForgeActive;
    float rippleLift = band * uRippleAmp * sin((dist - radius) * 14.0) * smoothstep(3.8, 0.2, uRippleTime);

    // Subtle procedural standing-seam architectural rib silhouette
    float seam = pow(max(0.0, cos(uv.x * 62.8318)), 16.0) * 0.032;
    pos.y += seam + rippleLift + idleWave;

    vWaveFront = band * smoothstep(3.2, 0.15, uRippleTime);

    vec4 worldPosition = modelMatrix * vec4(pos, 1.0);
    vWorldPos = worldPosition.xyz;
    vNormalDir = normalize(normalMatrix * normal);

    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

export const forgeFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec3 uPrevBase;
  uniform vec3 uPrevAccent;
  uniform vec3 uNextBase;
  uniform vec3 uNextAccent;
  uniform float uPrevRough;
  uniform float uNextRough;
  uniform float uPrevMetal;
  uniform float uNextMetal;
  uniform float uEmissiveEdge;
  uniform float uSolarGrid;
  uniform float uHeatGlow;

  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vNormalDir;
  varying float vWaveFront;
  varying float vBlend;

  void main() {
    vec3 N = normalize(vNormalDir);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 L1 = normalize(vec3(5.0, 7.0, 4.0));
    vec3 L2 = normalize(vec3(-6.0, 3.0, -5.0));

    // Blend previous & next surface parameters across the sweeping radial wave
    vec3 baseCol = mix(uPrevBase, uNextBase, vBlend);
    vec3 accentCol = mix(uPrevAccent, uNextAccent, vBlend);
    float rough = mix(uPrevRough, uNextRough, vBlend);
    float metal = mix(uPrevMetal, uNextMetal, vBlend);

    // Procedural standing-seam architectural grooves + brushed grain
    float seamCoord = fract(vUv.x * 10.0);
    float seamHighlight = smoothstep(0.03, 0.07, seamCoord) * smoothstep(0.14, 0.07, seamCoord);
    float seamShadow = smoothstep(0.0, 0.03, seamCoord) * smoothstep(0.06, 0.03, seamCoord);
    float microBrush = sin(vUv.x * 380.0) * 0.035;

    // Optional faint monocrystalline solar busbar grid
    float gx = smoothstep(0.96, 1.0, abs(sin(vUv.x * 31.4159)));
    float gy = smoothstep(0.97, 1.0, abs(sin(vUv.y * 25.1327)));
    float solarMask = max(gx, gy) * uSolarGrid * vBlend;

    // PBR-inspired specular & Fresnel reflection
    vec3 H1 = normalize(L1 + V);
    vec3 H2 = normalize(L2 + V);
    float shininess = mix(110.0, 14.0, rough);
    float spec1 = pow(max(dot(N, H1), 0.0), shininess) * mix(0.28, 1.25, metal);
    float spec2 = pow(max(dot(N, H2), 0.0), shininess * 0.7) * mix(0.2, 0.8, metal);
    float diff = max(dot(N, L1), 0.0) * 0.65 + max(dot(N, L2), 0.0) * 0.35;
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.4);

    vec3 col = baseCol * (0.36 + diff * 0.92 + microBrush);
    col += accentCol * (spec1 + spec2 * 0.65);
    col += accentCol * seamHighlight * (0.38 + metal * 0.45);
    col *= (1.0 - seamShadow * 0.35);

    // Subtle cool/amber Fresnel rim for dark obsidian silhouette pop
    vec3 rimTint = mix(vec3(0.55, 0.68, 0.85), vec3(0.96, 0.62, 0.04), uEmissiveEdge);
    col += rimTint * fresnel * (0.42 + uEmissiveEdge * 0.55);

    // Solar photovoltaic grid lines shimmer
    col += vec3(0.75, 0.85, 0.98) * solarMask * 0.38;

    // Incandescent electric amber crest right along the sweeping liquid material wave!
    vec3 waveColor = vec3(1.0, 0.62, 0.08);
    col += waveColor * vWaveFront * (1.7 + sin(uTime * 10.0) * 0.15);

    // Act 4 Thermal Solar Heat Shield subtle golden surface shimmer
    col += vec3(0.96, 0.58, 0.05) * uHeatGlow * (0.14 + fresnel * 0.45);

    gl_FragColor = vec4(col, 1.0);
  }
`;

export function createForgeShaderMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: forgeVertexShader,
    fragmentShader: forgeFragmentShader,
    uniforms: {
      uTime: { value: 0 },
      uRippleTime: { value: 10 },
      uRippleAmp: { value: 0.08 },
      uForgeActive: { value: 0 },
      uWaveSpeed: { value: 3.1 },
      uPrevBase: { value: new THREE.Color(0.16, 0.18, 0.22) },
      uPrevAccent: { value: new THREE.Color(0.34, 0.39, 0.48) },
      uNextBase: { value: new THREE.Color(0.16, 0.18, 0.22) },
      uNextAccent: { value: new THREE.Color(0.34, 0.39, 0.48) },
      uPrevRough: { value: 0.72 },
      uNextRough: { value: 0.72 },
      uPrevMetal: { value: 0.26 },
      uNextMetal: { value: 0.26 },
      uEmissiveEdge: { value: 0.15 },
      uSolarGrid: { value: 0.0 },
      uHeatGlow: { value: 0.0 },
    },
    toneMapped: false,
  });
}
