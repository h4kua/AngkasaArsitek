"use client";

import { useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { BREAKPOINTS, mapRange, PALETTE } from "./constants";

export default function WaterPlane({
  progressRef,
}: {
  progressRef: RefObject<number>;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const matRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame(() => {
    const reveal = mapRange(
      progressRef.current,
      BREAKPOINTS.landscapeReveal,
      BREAKPOINTS.structuralGrid
    );
    if (matRef.current) matRef.current.opacity = reveal * 0.92;
    if (meshRef.current) meshRef.current.visible = reveal > 0.002;
  });

  // Glossy standard material reflecting the static Environment map, instead
  // of drei's MeshReflectorMaterial. The reflector re-rendered the WHOLE scene
  // a second time every frame (plus a blur pass) just for this small pool —
  // the single most expensive thing in the hero. The env-map sheen reads as
  // water at this camera distance for a fraction of the cost.
  return (
    <mesh ref={meshRef} rotation={[-Math.PI / 2, 0, 0]} position={[2.5, 0.01, 2.5]}>
      <planeGeometry args={[8.5, 3.6]} />
      <meshStandardMaterial
        ref={matRef}
        color={PALETTE.mist}
        roughness={0.18}
        metalness={0.45}
        envMapIntensity={1.6}
        transparent
        opacity={0}
      />
    </mesh>
  );
}
