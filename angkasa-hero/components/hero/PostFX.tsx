"use client";

import {
  EffectComposer,
  Bloom,
  Vignette,
  N8AO,
  BrightnessContrast,
  HueSaturation,
} from "@react-three/postprocessing";

export default function PostFX() {
  return (
    <EffectComposer multisampling={0} enableNormalPass>
      {/* Contact AO — deeper darkening under the cantilever and planting. */}
      <N8AO
        aoRadius={0.5}
        intensity={1.4}
        distanceFalloff={1}
        quality="performance"
        halfRes
      />
      {/* Bloom only on genuine highlights now. The old 0.72 threshold let the
          whole bright sky bloom, which is what made every frame look hazy. */}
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
