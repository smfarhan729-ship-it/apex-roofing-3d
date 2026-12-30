import * as THREE from 'three';

export const laserVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const laserFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    // Crisp glowing core beam along center edge
    float edgeX = smoothstep(0.0, 0.08, vUv.x) * smoothstep(1.0, 0.92, vUv.x);
    float edgeY = smoothstep(0.0, 0.12, vUv.y) * smoothstep(1.0, 0.88, vUv.y);
    float border = max(
      smoothstep(0.025, 0.0, abs(vUv.x - 0.5) - 0.46),
      smoothstep(0.025, 0.0, abs(vUv.y - 0.5) - 0.46)
    );

    // Fine architectural scanline grid
    float gridX = smoothstep(0.95, 1.0, abs(sin(vUv.x * 50.0)));
    float gridY = smoothstep(0.95, 1.0, abs(sin(vUv.y * 34.0 + uTime * 2.4)));
    float scanBand = exp(-pow(abs(vUv.x - 0.5) * 6.0, 2.0));

    vec3 amber = vec3(1.0, 0.62, 0.06);
    float alpha = (border * 0.95 + scanBand * 0.28 + max(gridX, gridY) * 0.16) * edgeX * edgeY * uOpacity;
    vec3 color = amber * (1.25 + border * 1.4);

    gl_FragColor = vec4(color, clamp(alpha, 0.0, 0.95));
  }
`;

export function createLaserShaderMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: laserVertexShader,
    fragmentShader: laserFragmentShader,
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 0 },
    },
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });
}
