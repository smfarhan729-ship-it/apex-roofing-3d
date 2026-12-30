import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette, Noise } from '@react-three/postprocessing';
import * as THREE from 'three';
import { CameraRig } from './CameraRig';
import { StormAtmosphere } from './StormAtmosphere';
import { HeroMonolith } from './HeroMonolith';
import { StormArena } from './StormArena';
import { OrbitGallery } from './OrbitGallery';
import { experienceState } from '../../state/experienceStore';
import type { OrbitProject } from '../../data/apexData';
import type { DeviceProfile } from '../../hooks/useDeviceProfile';

interface ExperienceCanvasProps {
  profile: DeviceProfile;
  onSelectProject: (project: OrbitProject) => void;
}

function DynamicLighting() {
  const keyRef = useRef<THREE.DirectionalLight>(null);
  const rimRef = useRef<THREE.DirectionalLight>(null);
  const fogRef = useRef<THREE.Fog>(null);
  const bgRef = useRef<THREE.Color>(null);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const a = 1 - Math.exp(-3.5 * dt);
    const p = experienceState.smoothProgress;

    // Color choreography shifting across all 6 Acts
    let bgHex = '#050507';
    let keyCol = '#DCE6F5';
    let keyInt = 2.6;
    let rimCol = '#F59E0B';
    let rimInt = 2.2;

    if (p < 0.16) {
      // Act 1: Cold stormy descent
      bgHex = '#06070B';
      keyCol = '#B4CBE8';
      keyInt = 2.1;
      rimCol = '#F59E0B';
      rimInt = 2.6;
    } else if (p < 0.34) {
      // Act 2: Crisp laser inspection lighting
      bgHex = '#050508';
      keyCol = '#F8FAFC';
      keyInt = 3.0;
      rimCol = '#F59E0B';
      rimInt = 3.2;
    } else if (p < 0.52) {
      // Act 3: Warm studio forge glow
      bgHex = '#080709';
      keyCol = '#FFE2BA';
      keyInt = 2.8;
      rimCol = '#F59E0B';
      rimInt = 3.0;
    } else if (p < 0.7) {
      // Act 4: High-contrast wind-tunnel lighting
      bgHex = experienceState.stormMode === 'solar' ? '#0C0906' : '#05080F';
      keyCol = experienceState.stormMode === 'solar' ? '#FFD08A' : '#9CC2F0';
      keyInt = 2.6;
      rimCol = experienceState.stormMode === 'hurricane' ? '#60A5FA' : '#F59E0B';
      rimInt = 2.8;
    } else if (p < 0.88) {
      // Act 5: Deep obsidian orbital museum
      bgHex = '#050507';
      keyCol = '#E2E8F0';
      keyInt = 2.5;
      rimCol = '#F59E0B';
      rimInt = 2.2;
    } else {
      // Act 6: Golden-hour horizon monument finale!
      bgHex = '#0B0806';
      keyCol = '#FFD194';
      keyInt = 3.5;
      rimCol = '#F59E0B';
      rimInt = 4.2;
    }

    if (bgRef.current) bgRef.current.lerp(new THREE.Color(bgHex), a);
    if (fogRef.current) fogRef.current.color.lerp(new THREE.Color(bgHex), a);
    if (keyRef.current) {
      keyRef.current.color.lerp(new THREE.Color(keyCol), a);
      keyRef.current.intensity = THREE.MathUtils.lerp(keyRef.current.intensity, keyInt, a);
    }
    if (rimRef.current) {
      rimRef.current.color.lerp(new THREE.Color(rimCol), a);
      rimRef.current.intensity = THREE.MathUtils.lerp(rimRef.current.intensity, rimInt, a);
    }
  });

  return (
    <>
      <color ref={bgRef} attach="background" args={['#050507']} />
      <fog ref={fogRef} attach="fog" args={['#050507', 11, 32]} />
      <ambientLight intensity={0.34} color="#CBD5E1" />
      <directionalLight ref={keyRef} position={[7, 9, 6]} intensity={2.6} color="#DCE6F5" castShadow />
      <directionalLight ref={rimRef} position={[-6, 4, -7]} intensity={2.2} color="#F59E0B" />
    </>
  );
}

export function ExperienceCanvas({ profile, onSelectProject }: ExperienceCanvasProps) {
  return (
    <div
      className="fixed inset-0 z-0 scroll-rail"
      style={{ position: 'fixed', inset: 0, zIndex: 0 }}
    >
      <Canvas
        shadows
        dpr={profile.dpr}
        camera={{ position: [0, 12.2, 13.0], fov: profile.isMobile ? 46 : 38, near: 0.1, far: 80 }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.15,
        }}
        style={{ width: '100%', height: '100%', touchAction: 'pan-y' }}
      >
        <DynamicLighting />

        {/* Procedural Studio Environment — zero external HDRI CDN downloads */}
        <Environment resolution={128} frames={1}>
          <Lightformer form="rect" intensity={3.0} position={[8, 6, 5]} scale={[9, 4, 1]} color="#FFE3B8" />
          <Lightformer form="rect" intensity={2.2} position={[-7, 5, -5]} scale={[10, 5, 1]} color="#9CB8DA" />
          <Lightformer form="ring" intensity={1.6} position={[0, 10, 0]} rotation={[Math.PI / 2, 0, 0]} scale={10} color="#F8FAFC" />
        </Environment>

        <CameraRig isMobile={profile.isMobile} />
        <StormAtmosphere particleScale={profile.particleScale} />
        <HeroMonolith />
        <StormArena particleScale={profile.particleScale} />
        <OrbitGallery onSelectProject={onSelectProject} />

        {/* Postprocessing: Restrained cinematic Bloom + Vignette + Film Noise */}
        <EffectComposer multisampling={0}>
          <Bloom
            mipmapBlur
            luminanceThreshold={0.92}
            intensity={0.48}
            radius={0.62}
          />
          <Vignette offset={0.34} darkness={0.62} />
          <Noise opacity={0.028} />
        </EffectComposer>
      </Canvas>
    </div>
  );
}
