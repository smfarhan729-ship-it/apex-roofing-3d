import { useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { ArchVizEnvironment, type SkyMode } from './ArchVizEnvironment';
import { PropertyGrounds } from './PropertyGrounds';
import { LuxuryEstate } from './LuxuryEstate';
import { WeatherEffects } from './WeatherEffects';
import { CameraRig } from './CameraRig';
import type { RoofMaterialId } from '../../data/apexData';
import type { DeviceProfile } from '../../hooks/useDeviceProfile';

interface ExperienceCanvasProps {
  profile: DeviceProfile;
  material: RoofMaterialId;
  skyMode: SkyMode;
}

export function ExperienceCanvas({ profile, material, skyMode }: ExperienceCanvasProps) {
  const lightingStateRef = useRef({ windowGlow: 0.55 });

  return (
    <div
      className="fixed inset-0 z-0 scroll-rail"
      style={{ position: 'fixed', inset: 0, zIndex: 0 }}
    >
      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{ position: [18, 12.2, 26], fov: profile.isMobile ? 48 : 38, near: 0.2, far: 320 }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.04,
        }}
        style={{ width: '100%', height: '100%', touchAction: 'pan-y' }}
      >
        {/* Procedural Sky Dome Environment Reflections — zero external HDRI CDN calls */}
        <Environment resolution={256} frames={1}>
          <Lightformer form="ring" intensity={2.2} position={[0, 14, 0]} rotation={[Math.PI / 2, 0, 0]} scale={26} color="#E6F0FA" />
          <Lightformer form="rect" intensity={3.2} position={[22, 10, 14]} rotation={[0, -Math.PI / 3, 0]} scale={[16, 8, 1]} color="#FFE3BC" />
          <Lightformer form="rect" intensity={1.2} position={[-20, 6, -12]} rotation={[0, Math.PI / 1.5, 0]} scale={[18, 8, 1]} color="#B0C9E6" />
          <Lightformer form="rect" intensity={0.7} position={[0, -6, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[30, 30, 1]} color="#5C6B49" />
        </Environment>

        <ArchVizEnvironment isMobile={profile.isMobile} skyMode={skyMode} lightingStateRef={lightingStateRef} />
        <PropertyGrounds lightingStateRef={lightingStateRef} />
        <LuxuryEstate material={material} lightingStateRef={lightingStateRef} />
        <WeatherEffects particleScale={profile.particleScale} />
        <CameraRig isMobile={profile.isMobile} />
      </Canvas>
    </div>
  );
}
