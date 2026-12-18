import React, { useMemo, useRef, useLayoutEffect } from 'react';
import { useCurrentFrame } from 'remotion';
import * as THREE from 'three';
import { createSeededRng } from '../chemistry/oxoborane';

export interface MacroWorldProps {
  seed?: number;
  particleCount?: number;
  driftSpeed?: number;
  backgroundColor?: string;
}

interface ParticleDatum {
  x: number;
  y: number;
  z: number;
  scale: number;
  phase: number;
  speed: number;
}

/**
 * Deterministic cinematic microscopic environment:
 * Three-point studio/rim lighting + seeded instanced depth bokeh particles.
 */
export const MacroWorld: React.FC<MacroWorldProps> = ({
  seed = 20261027,
  particleCount = 110,
  driftSpeed = 0.012,
  backgroundColor = '#070612',
}) => {
  const frame = useCurrentFrame();
  const nearMeshRef = useRef<THREE.InstancedMesh>(null);
  const farMeshRef = useRef<THREE.InstancedMesh>(null);

  const { nearParticles, farParticles } = useMemo(() => {
    const rng = createSeededRng(seed);
    const near: ParticleDatum[] = [];
    const far: ParticleDatum[] = [];
    for (let i = 0; i < particleCount; i++) {
      const target = i < Math.floor(particleCount * 0.35) ? near : far;
      target.push({
        x: (rng() - 0.5) * (target === near ? 8.5 : 14),
        y: (rng() - 0.5) * (target === near ? 14 : 20),
        z: target === near ? 1.4 + rng() * 2.2 : -2.5 - rng() * 6.5,
        scale: target === near ? 0.028 + rng() * 0.045 : 0.02 + rng() * 0.055,
        phase: rng() * Math.PI * 2,
        speed: 0.6 + rng() * 0.9,
      });
    }
    return { nearParticles: near, farParticles: far };
  }, [seed, particleCount]);

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    if (nearMeshRef.current) {
      nearParticles.forEach((p, idx) => {
        const yOff = Math.sin(frame * driftSpeed * p.speed + p.phase) * 0.22;
        const xOff = Math.cos(frame * driftSpeed * 0.7 * p.speed + p.phase) * 0.14;
        dummy.position.set(p.x + xOff, p.y + yOff, p.z);
        dummy.scale.setScalar(p.scale);
        dummy.updateMatrix();
        nearMeshRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      nearMeshRef.current.instanceMatrix.needsUpdate = true;
    }

    if (farMeshRef.current) {
      farParticles.forEach((p, idx) => {
        const yOff = Math.sin(frame * driftSpeed * 0.5 * p.speed + p.phase) * 0.18;
        dummy.position.set(p.x, p.y + yOff, p.z);
        dummy.scale.setScalar(p.scale);
        dummy.updateMatrix();
        farMeshRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      farMeshRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [frame, nearParticles, farParticles, driftSpeed]);

  return (
    <>
      <color attach="background" args={[backgroundColor]} />
      <fog attach="fog" args={[backgroundColor, 6.5, 16]} />

      {/* Cinematic 3-point + cool rim lighting */}
      <ambientLight intensity={0.42} color="#D8DCFA" />
      <hemisphereLight args={['#8E98E8', '#151029', 0.45]} />
      <directionalLight position={[4.5, 6.0, 5.5]} intensity={2.1} color="#FFF9F2" />
      <directionalLight position={[-5.2, 2.5, -3.5]} intensity={1.35} color="#6CD8FF" />
      <pointLight position={[2.8, -4.5, 2.2]} intensity={0.85} color="#B88CE6" />

      {/* Far background depth motes */}
      <instancedMesh
        ref={farMeshRef}
        args={[undefined, undefined, farParticles.length]}
      >
        <sphereGeometry args={[1, 10, 10]} />
        <meshBasicMaterial
          color="#5F79C9"
          transparent
          opacity={0.22}
          depthWrite={false}
        />
      </instancedMesh>

      {/* Near out-of-focus foreground dust motes */}
      <instancedMesh
        ref={nearMeshRef}
        args={[undefined, undefined, nearParticles.length]}
      >
        <sphereGeometry args={[1, 12, 12]} />
        <meshBasicMaterial
          color="#A6C8FF"
          transparent
          opacity={0.14}
          depthWrite={false}
        />
      </instancedMesh>
    </>
  );
};
