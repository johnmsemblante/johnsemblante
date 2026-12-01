import * as T from "three";
import { mesh, randomSequence } from "./geometry";

export function createHorizon(root: T.Group) {
  const sky = new T.ShaderMaterial({
    side: T.DoubleSide,
    vertexShader: `varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `
      varying vec2 v;
      void main(){
        vec3 color=mix(vec3(.56,.74,.91),vec3(.16,.37,.75),smoothstep(0.,.39,v.y));
        vec2 p=vec2(v.x*44.,v.y*97.);
        float cloud=sin(p.x*.51+sin(p.y*.35))+sin(p.x*.82-p.y*.64)*.37+sin(p.y*1.8)*.55;
        float mask=smoothstep(.52,1.45,cloud)*smoothstep(.018,.045,v.y)*(1.-smoothstep(.17,.32,v.y));
        color=mix(color,vec3(.98,.74,.78),mask*.63);
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`,
  });
  mesh(root, new T.PlaneGeometry(240, 70), sky, 0, 32.29, -25.6);
  const random = randomSequence(35);
  const positions: number[] = [], colors: number[] = [], faces: number[] = [];
  const tint = new T.Color();
  for (const [center, width, depth, height] of [[-24,24,-23,4.7],[24,27,-23,5.7],[-35,27,-24,5.3],[36,29,-24,6.5]]) {
    const start = positions.length / 3;
    for (let i = 0; i <= 30; i++) {
      const t = i / 30;
      const crest = Math.sin(Math.PI*t) ** 1.25 * height *
        (.53 + .23 * Math.sin(t * 18 + center) + .24 * Math.sin(t * 37) + .16 * random());
      const x = center + (t - .5) * width;
      for (let row = 0; row < 3; row++) {
        const y = row === 0 ? -3.25 : row === 1 ? -2.48 + crest * .37 : -2.43 + crest;
        const z = depth + (2 - row) * 1.52 + (random() - .5) * .65;
        positions.push(x,y,z);
        tint.set(row === 0 ? "#6a8a99" : row === 1 ? "#789689" : "#a9b3c7")
          .multiplyScalar(.86 + random() * .24);
        colors.push(tint.r,tint.g,tint.b);
        const here = start + i * 3 + row;
        if (i && row) faces.push(here - 4, here - 1, here - 3, here - 3, here - 1, here);
      }
    }
  }
  const geometry = new T.BufferGeometry()
    .setAttribute("position", new T.Float32BufferAttribute(positions, 3))
    .setAttribute("color", new T.Float32BufferAttribute(colors, 3))
    .setIndex(faces);
  geometry.computeVertexNormals();
  mesh(root, geometry, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, toneMapped: false }));
}
