"use client";

import {
  EffectComposer,
  Bloom,
  Vignette,
  BrightnessContrast,
  HueSaturation,
} from "@react-three/postprocessing";

// N8AO (and the normal pass it needed) was dropped: together they rendered the
// scene an extra time every frame and then ran a full-screen AO shader on top.
// Real shadow maps already ground the villa; the AO's visual gain did not
// justify its cost. The remaining effects merge into one cheap full-screen
// pass plus bloom's mip chain.
export default function PostFX() {
  return (
    <EffectComposer multisampling={0}>
      {/* Bloom only on genuine highlights (glazing glow, sun), not the sky. */}
      <Bloom
        intensity={0.45}
        luminanceThreshold={0.88}
        luminanceSmoothing={0.15}
        mipmapBlur
      />
      {/* Grade: a touch more contrast and saturation for a cinematic, less
          washed-out image. */}
      <BrightnessContrast brightness={-0.02} contrast={0.12} />
      <HueSaturation saturation={0.12} />
      <Vignette eskil={false} offset={0.22} darkness={0.7} />
    </EffectComposer>
  );
}
