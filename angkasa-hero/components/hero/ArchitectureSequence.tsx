"use client";

/**
 * PLACEHOLDER ARCHITECTURE — read this before touching camera framing.
 *
 * Massing below is now shaped after a reference image the user supplied
 * (filename indicates it was AI-generated via Gemini, not a photo of a
 * real, built structure — treated here as a style/composition/material
 * reference, not a "must match exactly" target). Signature moves pulled
 * from it: two-story massing, a dramatic one-directional cantilevered
 * roof with a dark wood soffit, a vertical wood slat screen, and three
 * distinct material zones (white render, warm travertine, dark wood).
 *
 * This is still primitive-built (boxes + instanced slats), not a real
 * model — proportions and detail are an approximation, not a match.
 * Once a real photo or GLB/GLTF of the actual Angkasa design exists, this
 * file — and the camera keyframes in constants.ts — are what get
 * replaced. The wireframe→solid crossfade technique and the scroll-
 * progress wiring underneath it do not need to change.
 */

import { useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { Instances, Instance } from "@react-three/drei";
import * as THREE from "three";
import { BREAKPOINTS, mapRange, PALETTE } from "./constants";

const WOOD = PALETTE.walnut;

interface Volume {
  position: [number, number, number];
  size: [number, number, number];
  material: "render" | "travertine" | "wood";
}

// A coherent two-storey modern villa. Every volume now ABUTS its neighbours
// (shared faces, no floating pieces), and each glass facade sits FLUSH on the
// front face of the mass behind it — the earlier layout left the main glazing
// hanging ~2 units in front of the nearest wall, which read as a floating
// black slab rather than a window. Footprint ~x[2..6.4], z[-1.8..1.5].
// cy values make stacked masses INTERPENETRATE slightly rather than share a
// face — two coplanar faces (ground top vs upper bottom, roof vs upper top)
// z-fight, and a z-fighting quad reveals its triangulation diagonal, which is
// exactly the stray diagonal lines seen across the finished facades.
const GROUND = { cx: 4.2, cy: 0.95, cz: -0.3, w: 4.4, h: 1.9, d: 3.0 };
const UPPER = { cx: 4.8, cy: 2.45, cz: -0.55, w: 3.6, h: 1.3, d: 2.4 };

const VOLUMES: Volume[] = [
  // podium / plinth under the whole house
  { position: [4.1, 0.1, -0.15], size: [7.8, 0.2, 4.8], material: "travertine" },
  // ground-floor main mass (white render)
  { position: [GROUND.cx, GROUND.cy, GROUND.cz], size: [GROUND.w, GROUND.h, GROUND.d], material: "render" },
  // cantilevered upper floor, set back and offset right (white render)
  { position: [UPPER.cx, UPPER.cy, UPPER.cz], size: [UPPER.w, UPPER.h, UPPER.d], material: "render" },
  // warm travertine entry wing, abutting the ground mass on the left
  { position: [1.95, 0.85, 0.55], size: [1.7, 1.7, 2.0], material: "travertine" },
  // flat cantilevered roof slab capping the upper floor with an overhang
  // (sits low enough that the upper mass top is buried inside it, no coplanar face)
  { position: [4.4, 3.05, -0.4], size: [5.6, 0.18, 3.6], material: "wood" },
  // slim porch canopy floating over the ground-floor entrance (dark timber)
  { position: [2.9, 2.15, 1.1], size: [3.2, 0.14, 1.5], material: "wood" },
];

// Flush glazing on the front (+z) faces of the two main masses.
const GLASS_FACADES: { position: [number, number, number]; size: [number, number] }[] = [
  // ground-floor curtain wall, flush on the main mass front face
  { position: [GROUND.cx - 0.2, GROUND.cy - 0.1, GROUND.cz + GROUND.d / 2 + 0.02], size: [GROUND.w - 0.5, GROUND.h - 0.5] },
  // upper-floor window band, flush on the upper mass front face
  { position: [UPPER.cx, UPPER.cy, UPPER.cz + UPPER.d / 2 + 0.02], size: [UPPER.w - 0.6, UPPER.h - 0.4] },
];

// Vertical timber brise-soleil on the travertine entry wing's front face.
const SLAT_COUNT = 9;
const SLAT_X_RANGE: [number, number] = [1.25, 2.65];
const SLAT_Y = 0.95;
const SLAT_Z = 1.58;
const SLAT_HEIGHT = 1.5;

function materialColor(kind: Volume["material"]) {
  switch (kind) {
    case "render":
      return PALETTE.render;
    case "travertine":
      return PALETTE.travertine;
    case "wood":
      return WOOD;
  }
}

// Per-material surface response, so the three zones no longer read as one flat
// grey. Render is matte plaster, travertine a soft honed stone, wood a satin
// timber that catches a little of the sky.
function materialSurface(kind: Volume["material"]) {
  switch (kind) {
    case "render":
      return { roughness: 0.92, metalness: 0.0, envMapIntensity: 0.35 };
    case "travertine":
      return { roughness: 0.72, metalness: 0.0, envMapIntensity: 0.55 };
    case "wood":
      return { roughness: 0.5, metalness: 0.04, envMapIntensity: 0.7 };
  }
}

function VolumeMesh({
  volume,
  entranceRef,
  crossfadeRef,
}: {
  volume: Volume;
  entranceRef: RefObject<number>;
  crossfadeRef: RefObject<number>;
}) {
  const wireMeshRef = useRef<THREE.Mesh>(null);
  const wireMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const solidMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const solidMeshRef = useRef<THREE.Mesh>(null);

  useFrame(() => {
    const entrance = entranceRef.current; // 0 = not arrived yet, 1 = fully arrived
    const t = crossfadeRef.current; // 0 = pure wireframe, 1 = pure solid
    // Wireframe fades IN with entrance — it must never be visible before
    // its scene (a real bug in an earlier pass left it at opacity 1 from
    // scroll position 0, floating in the sky before scene 1-2 played).
    // Fully fades out once the solid volume takes over — the old 0.12 residual
    // left faint diagonal wireframe lines across the finished facades that read
    // as stray glitches.
    const wireOpacity = entrance * THREE.MathUtils.lerp(1, 0, t);
    if (wireMatRef.current) wireMatRef.current.opacity = wireOpacity;
    // An opacity-0 wireframe is still DRAWN: it writes its edge lines into the
    // depth buffer, and the solid face sitting at the same depth then fails
    // the depth test along those lines — one dark diagonal per box face, even
    // with an unlit material. Hide the wireframe outright once it is invisible.
    if (wireMeshRef.current) wireMeshRef.current.visible = wireOpacity > 0.002;
    const solidOpacity = entrance * t;
    const solidMat = solidMatRef.current;
    if (solidMat) {
      solidMat.opacity = solidOpacity;
      // Once fully faded in, render the mass in the opaque pass. Left in the
      // transparent pass, overlapping masses are sorted per object and can
      // draw over each other in the wrong order; opaque also lets the glass
      // (transparent) blend correctly on top.
      const wantTransparent = solidOpacity < 0.999;
      if (solidMat.transparent !== wantTransparent) {
        solidMat.transparent = wantTransparent;
        solidMat.needsUpdate = true;
      }
    }
    if (solidMeshRef.current) solidMeshRef.current.visible = solidOpacity > 0.002;
    if (solidMeshRef.current) {
      solidMeshRef.current.scale.setScalar(THREE.MathUtils.lerp(0.985, 1, t));
    }
  });

  return (
    <group position={volume.position}>
      {/* Wireframe guide (scene 3) */}
      <mesh ref={wireMeshRef}>
        <boxGeometry args={volume.size} />
        <meshBasicMaterial
          ref={wireMatRef}
          depthWrite={false}
          color={PALETTE.gold}
          wireframe
          transparent
          opacity={0}
        />
      </mesh>
      {/* Solid PBR volume (scenes 4-5), crossfaded in over the wireframe.
          castShadow only on volumes with real visual shadow value; the
          thin roof slab and podium contribute little and are skipped to
          keep the shadow pass cheap. */}
      <mesh
        ref={solidMeshRef}
        castShadow={volume.size[1] > 0.3}
        receiveShadow
      >
        {/* Subdivided so per-vertex fog (vFogDepth) no longer interpolates
            across one giant triangle pair — that mismatch drew a faint diagonal
            seam corner-to-corner on every large flat face. */}
        <boxGeometry args={[...volume.size, 4, 4, 4]} />
        <meshStandardMaterial
          ref={solidMatRef}
          color={materialColor(volume.material)}
          {...materialSurface(volume.material)}
          transparent
          opacity={0}
        />
      </mesh>
    </group>
  );
}

function SlatScreen({
  entranceRef,
  crossfadeRef,
}: {
  entranceRef: RefObject<number>;
  crossfadeRef: RefObject<number>;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const slats = useMemo(() => {
    const [minX, maxX] = SLAT_X_RANGE;
    return Array.from({ length: SLAT_COUNT }, (_, i) => {
      const x = minX + (i / (SLAT_COUNT - 1)) * (maxX - minX);
      return { x };
    });
  }, []);

  // Nine plain meshes sharing one geometry + material. The previous drei
  // <Instances> version never showed up on screen (its bounds sat at the
  // origin, so the batch was culled); at nine slats instancing saves nothing.
  const geometry = useMemo(() => new THREE.BoxGeometry(0.07, SLAT_HEIGHT, 0.08), []);
  const material = useMemo(
    () => new THREE.MeshStandardMaterial({ color: WOOD, roughness: 0.65, transparent: true, opacity: 0 }),
    []
  );

  useFrame(() => {
    const opacity = entranceRef.current * crossfadeRef.current;
    const first = groupRef.current?.children[0] as THREE.Mesh | undefined;
    if (first) (first.material as THREE.MeshStandardMaterial).opacity = opacity;
    if (groupRef.current) groupRef.current.visible = opacity > 0.002;
  });

  return (
    <group ref={groupRef}>
      {slats.map((s, i) => (
        <mesh key={i} geometry={geometry} material={material} position={[s.x, SLAT_Y, SLAT_Z]} />
      ))}
    </group>
  );
}

const BOULDERS: { position: [number, number, number]; scale: number }[] = [
  { position: [-1.4, 0.18, 1.8], scale: 0.32 },
  { position: [-0.6, 0.14, 2.4], scale: 0.22 },
  { position: [7.2, 0.2, 2.1], scale: 0.36 },
];

function Boulders({ entranceRef }: { entranceRef: RefObject<number> }) {
  const matRef = useRef<THREE.MeshStandardMaterial>(null);
  useFrame(() => {
    if (matRef.current) matRef.current.opacity = entranceRef.current;
  });
  return (
    <Instances limit={BOULDERS.length} castShadow receiveShadow>
      <dodecahedronGeometry args={[1, 0]} />
      <meshStandardMaterial
        ref={matRef}
        color={PALETTE.clay}
        roughness={1}
        transparent
        opacity={0}
      />
      {BOULDERS.map((b, i) => (
        <Instance key={i} position={b.position} scale={b.scale} rotation={[i, i * 2, i * 0.5]} />
      ))}
    </Instances>
  );
}

/**
 * Baked contact shadow: a soft dark falloff painted once into a small canvas
 * texture and laid on the ground under the plinth. Without it nothing dark
 * touched the base of the house (the key light throws its shadow behind), so
 * the villa read as hovering above the lawn. Costs one textured quad, versus
 * drei <ContactShadows>, which re-renders scene depth every frame.
 */
function GroundContact({ entranceRef }: { entranceRef: RefObject<number> }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const texture = useMemo(() => {
    const size = 256;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext("2d")!;
    const g = ctx.createRadialGradient(size / 2, size / 2, size * 0.18, size / 2, size / 2, size / 2);
    g.addColorStop(0, "rgba(0,0,0,0.75)");
    g.addColorStop(0.55, "rgba(0,0,0,0.35)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    return new THREE.CanvasTexture(canvas);
  }, []);

  useFrame(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const e = entranceRef.current;
    mesh.visible = e > 0.002;
    (mesh.material as THREE.MeshBasicMaterial).opacity = e;
  });

  return (
    <mesh ref={meshRef} rotation={[-Math.PI / 2, 0, 0]} position={[4.1, 0.02, -0.15]} renderOrder={1}>
      {/* slightly larger than the 7.8 x 4.8 plinth so the falloff shows past its edge */}
      <planeGeometry args={[11, 7.5]} />
      <meshBasicMaterial map={texture} transparent opacity={0} depthWrite={false} />
    </mesh>
  );
}

function GlassFacade({
  spec,
  glassOpacityRef,
  interiorRef,
}: {
  spec: (typeof GLASS_FACADES)[number];
  glassOpacityRef: RefObject<number>;
  interiorRef: RefObject<number>;
}) {
  const glassRef = useRef<THREE.MeshStandardMaterial>(null);
  const lightMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const frameGroupRef = useRef<THREE.Group>(null);

  // One shared timber material for every frame + mullion piece, so a single
  // opacity write in useFrame fades them all together.
  const frameMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: WOOD,
        roughness: 0.5,
        metalness: 0.05,
        transparent: true,
        opacity: 0,
      }),
    []
  );

  // Dark mullion grid over each facade: two verticals + one horizontal,
  // inset slightly in front of the glass. Cheap, but it's what makes the
  // planes read as architectural glazing rather than tinted rectangles.
  const [fw, fh] = spec.size;
  const mullions: { pos: [number, number, number]; size: [number, number, number] }[] = [
    { pos: [-fw / 6, 0, 0.02], size: [0.03, fh, 0.02] },
    { pos: [fw / 6, 0, 0.02], size: [0.03, fh, 0.02] },
    { pos: [0, 0, 0.02], size: [fw, 0.03, 0.02] },
  ];
  const frame: { pos: [number, number, number]; size: [number, number, number] }[] = [
    { pos: [-fw / 2, 0, 0.02], size: [0.04, fh, 0.04] },
    { pos: [fw / 2, 0, 0.02], size: [0.04, fh, 0.04] },
    { pos: [0, fh / 2, 0.02], size: [fw, 0.04, 0.04] },
    { pos: [0, -fh / 2, 0.02], size: [fw, 0.04, 0.04] },
  ];

  useFrame(() => {
    // Reached through the mesh (not the memoised value) so the React
    // Compiler doesn't flag a post-render mutation of a render-scope value.
    const frameMesh = frameGroupRef.current?.children[0] as THREE.Mesh | undefined;
    if (frameMesh) (frameMesh.material as THREE.MeshStandardMaterial).opacity = glassOpacityRef.current;
    // Plain transparent + opacity "fake glass" instead of a physically
    // transmissive material. MeshPhysicalMaterial's `transmission` needs
    // an extra full scene capture per transmissive object per frame — one
    // of the most expensive PBR features available, and the direct cause
    // of a large chunk of the reported slowdown once these facades became
    // visible. This reads as glass-enough (tinted, slightly reflective
    // via envMap, backed by a warm interior glow) without that cost.
    if (glassRef.current) {
      glassRef.current.opacity = glassOpacityRef.current * 0.55;
      // Flush glazing buries the separate glow plane inside the solid mass, so
      // the warm "interior lights on" beat now comes from the glass itself.
      glassRef.current.emissiveIntensity = interiorRef.current * 1.1;
    }
    if (lightMatRef.current) {
      lightMatRef.current.opacity = glassOpacityRef.current;
      lightMatRef.current.emissiveIntensity = interiorRef.current * 1.8;
    }
  });

  return (
    <group position={spec.position}>
      {/* warm interior light glow, sits behind the glass */}
      <mesh position={[0, 0, -0.05]}>
        <planeGeometry args={spec.size} />
        <meshStandardMaterial
          ref={lightMatRef}
          color={PALETTE.ink}
          emissive={PALETTE.gold}
          emissiveIntensity={0}
          transparent
          opacity={0}
          toneMapped={false}
        />
      </mesh>
      <mesh>
        <planeGeometry args={spec.size} />
        <meshStandardMaterial
          ref={glassRef}
          color={PALETTE.glass}
          emissive={PALETTE.gold}
          emissiveIntensity={0}
          roughness={0.07}
          metalness={0.6}
          envMapIntensity={1.4}
          transparent
          opacity={0}
        />
      </mesh>

      {/* dark timber frame + mullions — all share one animated material */}
      <group ref={frameGroupRef}>
        {[...frame, ...mullions].map((m, i) => (
          <mesh key={i} position={m.pos} material={frameMat}>
            <boxGeometry args={m.size} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export default function ArchitectureSequence({
  progressRef,
}: {
  progressRef: RefObject<number>;
}) {
  const gridVisibilityRef = useRef(0);
  const entranceRef = useRef(0);
  const crossfadeRef = useRef(0);
  const glassOpacityRef = useRef(0);
  const interiorRef = useRef(0);
  const groupRef = useRef<THREE.Group>(null);

  const groundGridLines = useMemo(() => {
    const lines: [number, number, number, number][] = [];
    for (let i = -8; i <= 8; i++) {
      lines.push([i, -8, i, 8]);
      lines.push([-8, i, 8, i]);
    }
    return lines;
  }, []);

  const gridGeometry = useMemo(() => {
    const positions = new Float32Array(groundGridLines.length * 6);
    groundGridLines.forEach(([x1, z1, x2, z2], i) => {
      positions.set([x1, 0, z1, x2, 0, z2], i * 6);
    });
    const geom = new THREE.BufferGeometry();
    geom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geom;
  }, [groundGridLines]);

  const gridMatRef = useRef<THREE.LineBasicMaterial>(null);

  useFrame(() => {
    const p = progressRef.current;

    gridVisibilityRef.current = mapRange(
      p,
      BREAKPOINTS.landscapeReveal,
      BREAKPOINTS.structuralGrid
    );
    entranceRef.current = gridVisibilityRef.current;

    if (gridMatRef.current) {
      gridMatRef.current.opacity =
        gridVisibilityRef.current *
        (1 - mapRange(p, BREAKPOINTS.architectureVolume, BREAKPOINTS.materialsTransition));
    }

    crossfadeRef.current = mapRange(
      p,
      BREAKPOINTS.structuralGrid,
      BREAKPOINTS.materialsTransition
    );

    glassOpacityRef.current = mapRange(
      p,
      BREAKPOINTS.architectureVolume,
      BREAKPOINTS.materialsTransition
    );

    interiorRef.current = mapRange(
      p,
      BREAKPOINTS.vegetationAnimation,
      BREAKPOINTS.interiorLighting
    );

    if (groupRef.current) {
      groupRef.current.scale.setScalar(
        THREE.MathUtils.lerp(0.94, 1, mapRange(p, BREAKPOINTS.structuralGrid, BREAKPOINTS.architectureVolume))
      );
    }
  });

  return (
    <group ref={groupRef}>
      {/* Scene 3: thin ground construction grid */}
      <lineSegments position={[0, 0.005, 0]}>
        <primitive object={gridGeometry} attach="geometry" />
        <lineBasicMaterial ref={gridMatRef} color={PALETTE.gold} transparent opacity={0} />
      </lineSegments>

      {VOLUMES.map((v, i) => (
        <VolumeMesh key={i} volume={v} entranceRef={entranceRef} crossfadeRef={crossfadeRef} />
      ))}

      <SlatScreen entranceRef={entranceRef} crossfadeRef={crossfadeRef} />
      <Boulders entranceRef={entranceRef} />
      <GroundContact entranceRef={entranceRef} />

      {GLASS_FACADES.map((spec, i) => (
        <GlassFacade
          key={i}
          spec={spec}
          glassOpacityRef={glassOpacityRef}
          interiorRef={interiorRef}
        />
      ))}
    </group>
  );
}
