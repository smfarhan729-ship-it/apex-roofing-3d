import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function WireframeRoofPrism() {
  const grpRef = useRef<THREE.Group>(null);
  const innerRef = useRef<THREE.Mesh>(null);

  const edgesGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-1.35, -0.45);
    shape.lineTo(0, 0.72);
    shape.lineTo(1.35, -0.45);
    shape.lineTo(1.02, -0.45);
    shape.lineTo(0, 0.44);
    shape.lineTo(-1.02, -0.45);
    shape.closePath();

    const extrude = new THREE.ExtrudeGeometry(shape, {
      depth: 1.9,
      bevelEnabled: false,
    });
    extrude.center();
    const edges = new THREE.EdgesGeometry(extrude, 18);
    extrude.dispose();
    return edges;
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (grpRef.current) {
      grpRef.current.rotation.y += dt * 0.62;
      grpRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.7) * 0.16 + 0.18;
    }
    if (innerRef.current) {
      innerRef.current.rotation.z -= dt * 0.45;
    }
  });

  return (
    <group ref={grpRef}>
      <lineSegments geometry={edgesGeo}>
        <lineBasicMaterial color="#F59E0B" transparent opacity={0.95} />
      </lineSegments>
      <mesh ref={innerRef} position={[0, -0.04, 0]}>
        <octahedronGeometry args={[0.28, 0]} />
        <meshBasicMaterial color="#FDE68A" wireframe transparent opacity={0.55} />
      </mesh>
    </group>
  );
}

export function PreloaderPrism() {
  return (
    <div className="w-48 h-48 sm:w-56 sm:h-56 mx-auto pointer-events-none">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0.3, 4.4], fov: 36 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <WireframeRoofPrism />
      </Canvas>
    </div>
  );
}
