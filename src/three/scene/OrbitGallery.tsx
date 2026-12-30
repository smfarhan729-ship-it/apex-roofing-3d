import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ORBIT_PROJECTS, type OrbitProject } from '../../data/apexData';
import { experienceState } from '../../state/experienceStore';

interface OrbitGalleryProps {
  onSelectProject: (project: OrbitProject) => void;
}

function MiniRoofSculpture({
  project,
  index,
  onSelect,
}: {
  project: OrbitProject;
  index: number;
  onSelect: (p: OrbitProject) => void;
}) {
  const grpRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const p = experienceState.smoothProgress;
    const t = state.clock.elapsedTime;
    const angle = (index / ORBIT_PROJECTS.length) * Math.PI * 2 + (p - 0.7) * Math.PI * 2.2;
    const radius = 5.4;

    if (grpRef.current) {
      grpRef.current.position.set(
        Math.cos(angle) * radius,
        18.0 + (index - 1.5) * 1.45 + Math.sin(t * 0.9 + index) * 0.16,
        Math.sin(angle) * radius
      );
      grpRef.current.rotation.y = -angle + t * 0.25;
      const isSelected = experienceState.selectedProjectId === project.id;
      const isHovered = experienceState.hoveredProjectId === project.id;
      const targetScale = isSelected ? 1.24 : isHovered ? 1.12 : 1.0;
      grpRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
    }

    if (ringRef.current) {
      ringRef.current.rotation.z = t * 0.5 + index;
      const active =
        experienceState.selectedProjectId === project.id ||
        experienceState.hoveredProjectId === project.id;
      const mat = ringRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = THREE.MathUtils.lerp(mat.opacity, active ? 0.95 : 0.28, 0.12);
    }
  });

  const roofColor =
    project.sculptureType === 'slate-cantilever'
      ? '#3B4250'
      : project.sculptureType === 'zinc-pavilion'
        ? '#738092'
        : project.sculptureType === 'solar-monolith'
          ? '#0F1B30'
          : '#8B3E2B';

  return (
    <group
      ref={grpRef}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(project);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        experienceState.hoveredProjectId = project.id;
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        if (experienceState.hoveredProjectId === project.id) {
          experienceState.hoveredProjectId = null;
        }
        document.body.style.cursor = '';
      }}
    >
      {/* Orbiting amber halo selector ring */}
      <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]} position={[0, -0.55, 0]}>
        <ringGeometry args={[1.45, 1.5, 48]} />
        <meshBasicMaterial color="#F59E0B" transparent opacity={0.28} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>

      {/* Architectural Base Volume */}
      <mesh position={[0, -0.22, 0]}>
        <boxGeometry args={[1.65, 0.52, 1.25]} />
        <meshStandardMaterial color="#181A20" roughness={0.78} metalness={0.22} />
      </mesh>

      {/* Warm Recessed Glazing Band */}
      <mesh position={[0, -0.24, 0.635]}>
        <boxGeometry args={[1.28, 0.24, 0.02]} />
        <meshStandardMaterial color="#21180E" emissive="#F59E0B" emissiveIntensity={0.85} toneMapped={false} />
      </mesh>

      {/* Distinct Sculptural Roof Silhouette per Commission */}
      {project.sculptureType === 'slate-cantilever' && (
        <mesh position={[0.16, 0.25, 0]} rotation={[0, 0, 0.22]}>
          <boxGeometry args={[2.55, 0.14, 1.75]} />
          <meshStandardMaterial color={roofColor} roughness={0.55} metalness={0.35} />
        </mesh>
      )}
      {project.sculptureType === 'zinc-pavilion' && (
        <group position={[0, 0.2, 0]}>
          <mesh position={[0, 0.12, 0.44]} rotation={[0.42, 0, 0]}>
            <boxGeometry args={[2.3, 0.08, 1.05]} />
            <meshStandardMaterial color={roofColor} metalness={0.92} roughness={0.24} />
          </mesh>
          <mesh position={[0, 0.12, -0.44]} rotation={[-0.42, 0, 0]}>
            <boxGeometry args={[2.3, 0.08, 1.05]} />
            <meshStandardMaterial color={roofColor} metalness={0.92} roughness={0.24} />
          </mesh>
        </group>
      )}
      {project.sculptureType === 'solar-monolith' && (
        <mesh position={[0, 0.22, 0]} rotation={[0.24, 0, 0]}>
          <boxGeometry args={[2.2, 0.1, 1.65]} />
          <meshStandardMaterial
            color={roofColor}
            metalness={0.85}
            roughness={0.1}
            emissive="#3B82F6"
            emissiveIntensity={0.22}
          />
        </mesh>
      )}
      {project.sculptureType === 'terracotta-hip' && (
        <mesh position={[0, 0.28, 0]} rotation={[0, Math.PI / 4, 0]}>
          <coneGeometry args={[1.45, 0.62, 4]} />
          <meshStandardMaterial color={roofColor} roughness={0.75} metalness={0.08} />
        </mesh>
      )}
    </group>
  );
}

export function OrbitGallery({ onSelectProject }: OrbitGalleryProps) {
  return (
    <group>
      {/* Subtle helical guide line connecting the 4 sculptures */}
      <mesh position={[0, 18.0, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[5.38, 5.42, 96]} />
        <meshBasicMaterial color="#F59E0B" transparent opacity={0.18} side={THREE.DoubleSide} />
      </mesh>
      <pointLight position={[0, 20.5, 0]} intensity={14} color="#FDE6C4" distance={22} decay={1.5} />
      {ORBIT_PROJECTS.map((project, idx) => (
        <MiniRoofSculpture
          key={project.id}
          project={project}
          index={idx}
          onSelect={onSelectProject}
        />
      ))}
    </group>
  );
}
