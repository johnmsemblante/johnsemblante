import * as T from "three";
import { FullScreenQuad } from "three/addons/postprocessing/Pass.js";

// Small HDR halo; geometric contacts and cached shadows supply the occlusion.
export function createStudioCompositor() {
    const target = new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType, samples: 2 });
    const material = new T.ShaderMaterial({
      uniforms: {
        colorMap: { value: target.texture }, texel: { value: new T.Vector2() },
      },
      depthWrite: false, depthTest: false, blending: T.NoBlending,
      vertexShader: "varying vec2 uv0; void main(){ uv0=uv; gl_Position=vec4(position.xy,0.,1.); }",
      fragmentShader: `
        varying vec2 uv0;
        uniform sampler2D colorMap;
        uniform vec2 texel;
        vec3 bright(vec2 offset) {
          vec3 color=texture2D(colorMap,uv0+offset*texel*4.).rgb;
          return color*smoothstep(1.2,3.2,max(max(color.r,color.g),color.b));
        }
        void main() {
          vec4 base = texture2D(colorMap, uv0);
          vec3 halo=(bright(vec2(1.,0.))+bright(vec2(-1.,0.))+bright(vec2(0.,1.))+bright(vec2(0.,-1.)))*.042;
          gl_FragColor = vec4(base.rgb+halo, max(base.a, clamp(max(halo.r,max(halo.g,halo.b)),0.,1.)));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
  return { target, material, quad: new FullScreenQuad(material) };

}
