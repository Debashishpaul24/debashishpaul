'use client';

import { useRef, type MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { heroValveParts } from '@/data/heroParts';

export interface ValveAssemblyProps {
  explodeProgressRef: MutableRefObject<number>;
  rotationProgressRef?: MutableRefObject<number>;
  selectedPartId: string | null;
  onSelectPart: (id: string) => void;
  reducedMotion: boolean;
  glbUrl?: string;
}

function OptionalGlbModel({ url }: { url: string }) {
  const gltf = useGLTF(url, true);
  return <primitive object={gltf.scene} />;
}

export function ValveAssemblyMesh({
  explodeProgressRef,
  rotationProgressRef,
  selectedPartId,
  onSelectPart,
  reducedMotion,
  glbUrl,
}: ValveAssemblyProps) {
  const rootGroupRef = useRef<THREE.Group>(null);
  const partRefs = useRef<Record<string, THREE.Group | null>>({});

  useFrame((state, delta) => {
    const progress = THREE.MathUtils.clamp(explodeProgressRef.current, 0, 1);

    if (rootGroupRef.current) {
      if (rotationProgressRef) {
        const factor = reducedMotion ? 1 : Math.min(1, delta * 9);
        rootGroupRef.current.rotation.y = THREE.MathUtils.lerp(
          rootGroupRef.current.rotation.y,
          rotationProgressRef.current,
          factor
        );
      } else if (!reducedMotion) {
        rootGroupRef.current.rotation.y = -0.35 + Math.sin(state.clock.elapsedTime * 0.45) * 0.28;
      }
    }

    const factor = reducedMotion ? 1 : Math.min(1, delta * 10);
    heroValveParts.forEach((part) => {
      const grp = partRefs.current[part.id];
      if (!grp) return;
      const [ox, oy, oz] = part.explodeOffset;
      grp.position.x = THREE.MathUtils.lerp(grp.position.x, ox * progress, factor);
      grp.position.y = THREE.MathUtils.lerp(grp.position.y, oy * progress, factor);
      grp.position.z = THREE.MathUtils.lerp(grp.position.z, oz * progress, factor);
    });
  });

  if (glbUrl) {
    return (
      <group ref={rootGroupRef} position={[0, -0.68, 0]}>
        <OptionalGlbModel url={glbUrl} />
      </group>
    );
  }

  const forgedSteelColor = '#DCE7DD';
  const castBodyColor = '#C4D5C7';
  const chromeBallColor = '#FFFFFF';
  const ptfeColor = '#DCEFC4';
  const stemColor = '#EDF4EE';
  const leverColor = '#64B37C';
  const accentRingColor = '#93D486';

  function bindPartRef(id: string) {
    return (el: THREE.Group | null) => {
      partRefs.current[id] = el;
    };
  }

  function highlightEmissive(id: string) {
    return selectedPartId === id ? '#64B37C' : '#000000';
  }

  function highlightIntensity(id: string) {
    return selectedPartId === id ? 0.35 : 0;
  }

  return (
    <group ref={rootGroupRef} position={[0, -0.68, 0]} rotation={[0.16, -0.35, 0]}>
      {/* 01 // Forged Upstream End Cap */}
      <group
        ref={bindPartRef('end-cap-left')}
        onClick={(e) => {
          e.stopPropagation();
          onSelectPart('end-cap-left');
        }}
      >
        <mesh position={[-1.08, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
          <cylinderGeometry args={[0.9, 0.9, 0.22, 32]} />
          <meshStandardMaterial
            color={forgedSteelColor}
            metalness={0.93}
            roughness={0.14}
            envMapIntensity={1.6}
            emissive={highlightEmissive('end-cap-left')}
            emissiveIntensity={highlightIntensity('end-cap-left')}
          />
        </mesh>
        <mesh position={[-0.82, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
          <cylinderGeometry args={[0.56, 0.62, 0.32, 28]} />
          <meshStandardMaterial
            color={forgedSteelColor}
            metalness={0.93}
            roughness={0.14}
            envMapIntensity={1.6}
            emissive={highlightEmissive('end-cap-left')}
            emissiveIntensity={highlightIntensity('end-cap-left')}
          />
        </mesh>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const angle = (i / 6) * Math.PI * 2;
          return (
            <mesh
              key={i}
              position={[-1.08, Math.sin(angle) * 0.72, Math.cos(angle) * 0.72]}
              rotation={[0, 0, Math.PI / 2]}
              castShadow
            >
              <cylinderGeometry args={[0.07, 0.07, 0.26, 6]} />
              <meshStandardMaterial color="#58665A" metalness={0.9} roughness={0.32} />
            </mesh>
          );
        })}
      </group>

      {/* 02 // Energized Primary Seat Rings (Pair) */}
      <group
        ref={bindPartRef('seat-rings')}
        onClick={(e) => {
          e.stopPropagation();
          onSelectPart('seat-rings');
        }}
      >
        <mesh position={[-0.56, 0, 0]} rotation={[0, Math.PI / 2, 0]} castShadow>
          <torusGeometry args={[0.42, 0.075, 16, 36]} />
          <meshStandardMaterial
            color={ptfeColor}
            metalness={0.18}
            roughness={0.55}
            emissive={highlightEmissive('seat-rings')}
            emissiveIntensity={highlightIntensity('seat-rings')}
          />
        </mesh>
        <mesh position={[0.56, 0, 0]} rotation={[0, Math.PI / 2, 0]} castShadow>
          <torusGeometry args={[0.42, 0.075, 16, 36]} />
          <meshStandardMaterial
            color={ptfeColor}
            metalness={0.18}
            roughness={0.55}
            emissive={highlightEmissive('seat-rings')}
            emissiveIntensity={highlightIntensity('seat-rings')}
          />
        </mesh>
      </group>

      {/* 03 // Precision-Lapped Full-Bore Ball */}
      <group
        ref={bindPartRef('bore-ball')}
        onClick={(e) => {
          e.stopPropagation();
          onSelectPart('bore-ball');
        }}
      >
        <mesh castShadow receiveShadow>
          <sphereGeometry args={[0.5, 36, 28]} />
          <meshStandardMaterial
            color={chromeBallColor}
            metalness={1.0}
            roughness={0.04}
            envMapIntensity={2.0}
            emissive={highlightEmissive('bore-ball')}
            emissiveIntensity={highlightIntensity('bore-ball')}
          />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.24, 0.24, 1.02, 24]} />
          <meshStandardMaterial color="#273229" metalness={0.5} roughness={0.65} />
        </mesh>
      </group>

      {/* 04 // Heavy-Wall Center Body Housing + Downstream Partner Flange + Tie Bolts */}
      <group
        ref={bindPartRef('center-body')}
        onClick={(e) => {
          e.stopPropagation();
          onSelectPart('center-body');
        }}
      >
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
          <cylinderGeometry args={[0.66, 0.66, 1.0, 8]} />
          <meshStandardMaterial
            color={castBodyColor}
            metalness={0.92}
            roughness={0.16}
            envMapIntensity={1.55}
            emissive={highlightEmissive('center-body')}
            emissiveIntensity={highlightIntensity('center-body')}
            transparent
            opacity={0.68}
          />
        </mesh>
        <mesh position={[0, 0.7, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.6, 0.16, 0.6]} />
          <meshStandardMaterial
            color="#5C6B5E"
            metalness={0.86}
            roughness={0.3}
            emissive={highlightEmissive('center-body')}
            emissiveIntensity={highlightIntensity('center-body')}
          />
        </mesh>
        <mesh position={[0.82, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
          <cylinderGeometry args={[0.56, 0.62, 0.32, 28]} />
          <meshStandardMaterial color={forgedSteelColor} metalness={0.93} roughness={0.14} envMapIntensity={1.6} />
        </mesh>
        <mesh position={[1.08, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
          <cylinderGeometry args={[0.9, 0.9, 0.22, 32]} />
          <meshStandardMaterial color={forgedSteelColor} metalness={0.93} roughness={0.14} envMapIntensity={1.6} />
        </mesh>
        {[
          [0, 0.64, 0.64],
          [0, 0.64, -0.64],
          [0, -0.64, 0.64],
          [0, -0.64, -0.64],
        ].map((pos, idx) => (
          <mesh key={idx} position={[pos[0], pos[1], pos[2]]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.045, 0.045, 2.24, 10]} />
            <meshStandardMaterial color="#5E6E61" metalness={0.9} roughness={0.25} />
          </mesh>
        ))}
      </group>

      {/* 05 // Anti-Blowout Control Stem */}
      <group
        ref={bindPartRef('control-stem')}
        onClick={(e) => {
          e.stopPropagation();
          onSelectPart('control-stem');
        }}
      >
        <mesh position={[0, 0.84, 0]} castShadow>
          <cylinderGeometry args={[0.11, 0.11, 0.82, 20]} />
          <meshStandardMaterial
            color={stemColor}
            metalness={0.94}
            roughness={0.16}
            emissive={highlightEmissive('control-stem')}
            emissiveIntensity={highlightIntensity('control-stem')}
          />
        </mesh>
        <mesh position={[0, 0.54, 0]} castShadow>
          <cylinderGeometry args={[0.18, 0.18, 0.08, 20]} />
          <meshStandardMaterial color={stemColor} metalness={0.94} roughness={0.16} />
        </mesh>
      </group>

      {/* 06 // Chevron Gland Packing Stack */}
      <group
        ref={bindPartRef('gland-packing')}
        onClick={(e) => {
          e.stopPropagation();
          onSelectPart('gland-packing');
        }}
      >
        {[0, 0.08, 0.16].map((offsetY, i) => (
          <mesh key={i} position={[0, 0.85 + offsetY, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <torusGeometry args={[0.15, 0.036, 12, 24]} />
            <meshStandardMaterial
              color={i % 2 === 0 ? accentRingColor : ptfeColor}
              metalness={0.28}
              roughness={0.48}
              emissive={highlightEmissive('gland-packing')}
              emissiveIntensity={highlightIntensity('gland-packing')}
            />
          </mesh>
        ))}
        <mesh position={[0, 1.09, 0]} castShadow>
          <boxGeometry args={[0.42, 0.09, 0.24]} />
          <meshStandardMaterial color="#58665A" metalness={0.86} roughness={0.28} />
        </mesh>
      </group>

      {/* 07 // Lockable Lever & Hub Assembly */}
      <group
        ref={bindPartRef('safety-lever')}
        onClick={(e) => {
          e.stopPropagation();
          onSelectPart('safety-lever');
        }}
      >
        <mesh position={[0, 1.24, 0]} castShadow>
          <cylinderGeometry args={[0.2, 0.22, 0.16, 20]} />
          <meshStandardMaterial
            color={leverColor}
            metalness={0.55}
            roughness={0.14}
            envMapIntensity={1.65}
            emissive={highlightEmissive('safety-lever')}
            emissiveIntensity={highlightIntensity('safety-lever')}
          />
        </mesh>
        <mesh position={[0.7, 1.26, 0]} castShadow>
          <boxGeometry args={[1.4, 0.1, 0.16]} />
          <meshStandardMaterial
            color={leverColor}
            metalness={0.52}
            roughness={0.14}
            envMapIntensity={1.65}
            emissive={highlightEmissive('safety-lever')}
            emissiveIntensity={highlightIntensity('safety-lever')}
          />
        </mesh>
        <mesh position={[1.15, 1.26, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.09, 0.09, 0.54, 16]} />
          <meshStandardMaterial color="#93D486" metalness={0.45} roughness={0.16} envMapIntensity={1.5} />
        </mesh>
        <mesh position={[-0.22, 1.17, 0.12]}>
          <cylinderGeometry args={[0.04, 0.04, 0.14, 10]} />
          <meshStandardMaterial color="#DCEFC4" metalness={0.6} roughness={0.25} />
        </mesh>
      </group>
    </group>
  );
}
