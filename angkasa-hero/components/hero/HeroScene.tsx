"use client";

import { useRef, type RefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import CameraRig from "./CameraRig";
import SkyLayer from "./SkyLayer";
import Landscape from "./Landscape";
import WaterPlane from "./WaterPlane";
import ArchitectureSequence from "./ArchitectureSequence";
import PostFX from "./PostFX";

/**
 * Re-render the shadow map only when something that casts a shadow moved.
 * Everything that casts (the villa volumes, boulders) changes purely with
 * scroll progress, and the key light is static — so recomputing the shadow
 * map on idle frames is wasted work. three's default re-renders it every frame.
 */
function ShadowOnDemand({ progressRef }: { progressRef: RefObject<number> }) {
  const last = useRef(-1);

  useFrame(({ gl }) => {
    gl.shadowMap.autoUpdate = false;
    const p = progressRef.current;
    if (Math.abs(p - last.current) > 0.0005) {
      last.current = p;
      gl.shadowMap.needsUpdate = true;
    }
  });

  return null;
}

/**
 * Everything WebGL lives here so it can be split into its own chunk and
 * lazy-loaded (see HeroExperience): three.js + drei + postprocessing are
 * ~440 KB gzipped, and loading them up front held back the headline and
 * the rest of the page.
 */
export default function HeroScene({
  progressRef,
  active,
}: {
  progressRef: RefObject<number>;
  active: boolean;
}) {
  return (
    <Canvas
      // Stop rendering entirely once the visitor has scrolled past the
      // hero — previously the GPU kept drawing the full scene at 60fps
      // behind the rest of the site.
      frameloop={active ? "always" : "never"}
      shadows
      // 1.25 cap: on a 2x/3x laptop or phone screen the old 1.4 meant
      // ~2x the pixels of 1.0 for every pass (scene, bloom, grade).
      dpr={[1, 1.25]}
      gl={{
        // The EffectComposer renders into its own targets, so MSAA on
        // the default framebuffer was paid for and never seen.
        antialias: false,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 0.92,
      }}
      camera={{ fov: 32, near: 0.1, far: 200, position: [0, 6.5, 34] }}
      aria-hidden="true"
      className="absolute inset-0"
    >
      <ShadowOnDemand progressRef={progressRef} />
      <CameraRig progressRef={progressRef} />
      <SkyLayer progressRef={progressRef} />
      <Landscape progressRef={progressRef} />
      <WaterPlane progressRef={progressRef} />
      <ArchitectureSequence progressRef={progressRef} />
      <PostFX />
    </Canvas>
  );
}
