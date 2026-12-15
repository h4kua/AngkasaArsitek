"use client";

import { useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { Instances, Instance } from "@react-three/drei";
import * as THREE from "three";
import { BREAKPOINTS, mapRange, PALETTE } from "./constants";

const TREE_COUNT = 26;

// Deterministic PRNG so the scatter is stable across renders/reloads
// instead of relying on Math.random (which would repaint the forest on
// every hot-reload and every visitor).
function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface TreeSpec {
  position: [number, number, number];
  scale: number;
  phase: number;
}

function useTreeScatter(): TreeSpec[] {
  return useMemo(() => {
    const rand = mulberry32(1337);
    const specs: TreeSpec[] = [];
    while (specs.length < TREE_COUNT) {
      const angle = rand() * Math.PI * 2;
      // Pushed further out and thinned so the trees frame the villa instead of
      // burying it — the old scatter dropped big trees right in front of the
      // house and occluded the whole facade.
      const radius = 6 + rand() * 9;
      const position: [number, number, number] = [
        Math.cos(angle) * radius,
        0,
        Math.sin(angle) * radius - 3,
      ];
      // keep the villa + deck footprint (and the camera's left-front approach) clear
      if (position[0] > -2.5 && position[0] < 8 && position[2] > -4 && position[2] < 5.5) continue;
      specs.push({ position, scale: 0.55 + rand() * 0.55, phase: rand() * Math.PI * 2 });
    }
    return specs;
  }, []);
}

// One canopy tier of the tree, instanced. Three stacked tiers (wide→narrow)
// read as a full, layered tree instead of a single flat triangle, and the
// two greens give the canopy real light/shadow depth.
function CanopyTier({
  trees,
  revealRef,
  windRef,
  radius,
  height,
  yOffset,
  color,
}: {
  trees: TreeSpec[];
  revealRef: RefObject<number>;
  windRef: RefObject<number>;
  radius: number;
  height: number;
  yOffset: number;
  color: string;
}) {
  const matRef = useRef<THREE.MeshStandardMaterial>(null);
  const refs = useRef<(THREE.Object3D | null)[]>([]);

  useFrame(({ clock }) => {
    if (matRef.current) matRef.current.opacity = revealRef.current;
    const wind = windRef.current;
    const time = clock.getElapsedTime();
    trees.forEach((spec, i) => {
      const ref = refs.current[i];
      if (!ref) return;
      const sway = Math.sin(time * 1.4 + spec.phase) * 0.06 * wind;
      ref.rotation.z = sway;
      ref.rotation.x = sway * 0.4;
    });
  });

  return (
    <Instances limit={TREE_COUNT}>
      <coneGeometry args={[radius, height, 8]} />
      <meshStandardMaterial
        ref={matRef}
        color={color}
        roughness={0.85}
        transparent
        opacity={0}
      />
      {trees.map((spec, i) => (
        <Instance
          key={i}
          ref={(el: THREE.Object3D | null) => {
            refs.current[i] = el;
          }}
          position={[spec.position[0], yOffset * spec.scale, spec.position[2]]}
          scale={spec.scale}
        />
      ))}
    </Instances>
  );
}

function TreeInstances({
  trees,
  windRef,
  revealRef,
}: {
  trees: TreeSpec[];
  windRef: RefObject<number>;
  revealRef: RefObject<number>;
}) {
  const trunkMatRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame(() => {
    if (trunkMatRef.current) trunkMatRef.current.opacity = revealRef.current;
  });

  return (
    <>
      <Instances limit={TREE_COUNT}>
        <cylinderGeometry args={[0.05, 0.09, 1, 6]} />
        <meshStandardMaterial
          ref={trunkMatRef}
          color="#4A3726"
          roughness={0.95}
          transparent
          opacity={0}
        />
        {trees.map((spec, i) => (
          <Instance
            key={i}
            position={[spec.position[0], 0.5 * spec.scale, spec.position[2]]}
            scale={spec.scale}
          />
        ))}
      </Instances>
      {/* three stacked canopy tiers */}
      <CanopyTier trees={trees} revealRef={revealRef} windRef={windRef} radius={0.62} height={1.0} yOffset={1.05} color={PALETTE.foliageLo} />
      <CanopyTier trees={trees} revealRef={revealRef} windRef={windRef} radius={0.5} height={0.9} yOffset={1.5} color={PALETTE.foliageHi} />
      <CanopyTier trees={trees} revealRef={revealRef} windRef={windRef} radius={0.34} height={0.8} yOffset={1.95} color={PALETTE.foliageHi} />
    </>
  );
}

export default function Landscape({
  progressRef,
}: {
  progressRef: RefObject<number>;
}) {
  const groundRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.MeshStandardMaterial>(null);
  const windRef = useRef(0);
  const revealRef = useRef(0);
  const trees = useTreeScatter();

  useFrame(() => {
    const p = progressRef.current;
    const reveal = mapRange(p, BREAKPOINTS.cloudMovement, BREAKPOINTS.landscapeReveal);
    revealRef.current = reveal;

    if (materialRef.current) materialRef.current.opacity = reveal;
    if (groundRef.current) {
      groundRef.current.visible = reveal > 0.002;
    }

    windRef.current = mapRange(
      p,
      BREAKPOINTS.materialsTransition,
      BREAKPOINTS.vegetationAnimation
    );
  });

  return (
    <group>
      <mesh ref={groundRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        {/* Wide enough that its edge is lost in the fog: the old 16-unit disc
            ended visibly at the horizon and read as a floating island. */}
        <circleGeometry args={[400, 48]} />
        <meshStandardMaterial
          ref={materialRef}
          color={PALETTE.grass}
          roughness={1}
          transparent
          opacity={0}
        />
      </mesh>

      <TreeInstances trees={trees} windRef={windRef} revealRef={revealRef} />
    </group>
  );
}
