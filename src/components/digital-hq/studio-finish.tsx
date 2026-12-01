"use client";

import { useEffect, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as T from "three";
import { createStudioCompositor } from "./studio-compositor";

// The same linear-light compositor is used by the fallback capture tool.
export function StudioFinish() {
  const { gl, size, viewport } = useThree();
  const pass = useMemo(createStudioCompositor, []);
  useEffect(() => {
    const ratio = gl.getPixelRatio(), width = Math.max(1, Math.round(size.width * ratio)), height = Math.max(1, Math.round(size.height * ratio));
    pass.target.setSize(width, height);
    pass.material.uniforms.texel.value.set(ratio / width, ratio / height);
  }, [gl, pass, size.width, size.height, viewport.dpr]);
  useEffect(() => () => { pass.target.dispose(); pass.material.dispose(); pass.quad.dispose(); }, [pass]);
  useFrame(({ scene, camera }) => {
    const previousTarget = gl.getRenderTarget();
    gl.setRenderTarget(pass.target);
    gl.render(scene, camera);
    gl.setRenderTarget(previousTarget);
    pass.quad.render(gl);
  }, 1);
  return null;
}
