'use client';

import { Suspense, useEffect, type MutableRefObject } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import { ValveAssemblyMesh } from './ValveAssemblyMesh';

export interface ValveStudioCanvasProps {
  explodeProgressRef: MutableRefObject<number>;
  rotationProgressRef?: MutableRefObject<number>;
  selectedPartId: string | null;
  onSelectPart: (id: string) => void;
  reducedMotion: boolean;
  allowOrbit?: boolean;
  glbUrl?: string;
  onContextLost?: () => void;
}

function ResponsiveStudioRig() {
  const { camera, size } = useThree();
  useEffect(() => {
    const aspect = size.width / Math.max(1, size.height);
    camera.position.z = aspect < 1.1 ? 9.0 : 6.8;
    camera.position.y = aspect < 1.1 ? 0.95 : 0.85;
    camera.updateProjectionMatrix();
  }, [camera, size.width, size.height]);
  return null;
}

export function ValveStudioCanvas({
  explodeProgressRef,
  rotationProgressRef,
  selectedPartId,
  onSelectPart,
  reducedMotion,
  allowOrbit = true,
  glbUrl,
  onContextLost,
}: ValveStudioCanvasProps) {
  return (
    <Canvas
      shadows
      dpr={[1, 1.25]}
      camera={{ position: [0.2, 0.85, 6.8], fov: 36, near: 0.1, far: 45 }}
      gl={{ antialias: true, powerPreference: 'high-performance', alpha: true }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener(
          'webglcontextlost',
          (e) => {
            e.preventDefault();
            onContextLost?.();
          },
          false
        );
      }}
      onPointerMissed={() => onSelectPart('')}
    >
      <ResponsiveStudioRig />

      {/* Bright high-key white key + emerald specular rim studio lighting */}
      <ambientLight intensity={1.05} color="#FFFFFF" />
      <directionalLight
        position={[4, 7, 5]}
        intensity={2.9}
        color="#FFFFFF"
        castShadow
        shadow-mapSize-width={512}
        shadow-mapSize-height={512}
      />
      <directionalLight position={[-5, 3, -3]} intensity={1.55} color="#93D486" />
      <spotLight position={[0, 8, 2.5]} angle={0.5} penumbra={0.75} intensity={1.9} color="#FFFFFF" />

      {/* High-contrast studio softbox reflections for mirror metalness & clearcoat */}
      <Environment resolution={128} frames={1}>
        <group rotation={[-Math.PI / 5, 0, 0]}>
          <Lightformer
            form="rect"
            intensity={3.6}
            color="#FFFFFF"
            position={[0, 5.5, 2]}
            scale={[12, 4.5, 1]}
          />
          <Lightformer
            form="rect"
            intensity={2.1}
            color="#FFFFFF"
            position={[-6, 1.5, 3]}
            rotation={[0, Math.PI / 2, 0]}
            scale={[8, 4, 1]}
          />
          <Lightformer
            form="rect"
            intensity={1.7}
            color="#93D486"
            position={[6, 2, -2]}
            rotation={[0, -Math.PI / 2, 0]}
            scale={[8, 4, 1]}
          />
          <Lightformer
            form="ring"
            intensity={1.4}
            color="#DCEFC4"
            position={[0, -4, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            scale={[10, 10, 1]}
          />
        </group>
      </Environment>

      <Suspense fallback={null}>
        <ValveAssemblyMesh
          explodeProgressRef={explodeProgressRef}
          rotationProgressRef={rotationProgressRef}
          selectedPartId={selectedPartId}
          onSelectPart={(id) => onSelectPart(id)}
          reducedMotion={reducedMotion}
          glbUrl={glbUrl}
        />
      </Suspense>

      <ContactShadows
        position={[0, -1.78, 0]}
        opacity={0.32}
        scale={9}
        frames={1}
        resolution={128}
        blur={2.0}
        far={3.8}
        color="#457A4C"
      />

      {allowOrbit && (
        <OrbitControls
          enablePan={false}
          enableZoom={false}
          minPolarAngle={Math.PI / 4}
          maxPolarAngle={(Math.PI * 3) / 5}
        />
      )}
    </Canvas>
  );
}
