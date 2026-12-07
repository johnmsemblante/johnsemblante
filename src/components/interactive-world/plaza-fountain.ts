import * as T from "three";
import { material, mesh } from "./geometry";

const waterVertex = `
  varying vec2 vFountainUv;
  void main() {
    vFountainUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export function createPlazaFountain(group: T.Group, y: number, z: number, stone: T.MeshStandardMaterial) {
  const edge = stone.clone();
  edge.color.set("#e2cbb1");
  edge.roughness = .69;
  edge.bumpScale = .012;
  edge.side = T.FrontSide;
  const profile = [
    [1.13, -.065], [1.13, -.019], [1.067, -.01], [1.067, .22],
    [1.02, .263], [.9, .263], [.86, .224], [.86, .045],
  ].map(([radius, height]) => new T.Vector2(radius, height));
  mesh(group, new T.LatheGeometry(profile, 72), edge, 0, y, z).receiveShadow = true;

  const time = { value: 0 };
  const surface = new T.ShaderMaterial({
    uniforms: { time },
    vertexShader: waterVertex,
    fragmentShader: `
      uniform float time;
      varying vec2 vFountainUv;
      void main() {
        vec2 p = (vFountainUv - 0.5) * 2.0;
        float radius = length(p);
        float spread = smoothstep(0.04, 0.18, radius);
        float rolling = radius * 56.0 - time * 10.5 + 0.57 * sin(p.x * 14.0 + p.y * 9.0);
        float crossings = sin(p.x * 20.0 + p.y * 13.0 + time * 1.15) * sin(p.y * 24.0 - p.x * 8.0 - time * 1.5);
        vec2 normalXY = p / max(radius, 0.01) * cos(rolling) * (0.059 - 0.021 * radius) * spread;
        vec3 normal = normalize(vec3(normalXY.x, 1.0, normalXY.y + 0.021 * crossings));
        vec3 view = vec3(viewMatrix[0].z, viewMatrix[1].z, viewMatrix[2].z);
        float fresnel = pow(1.0 - clamp(dot(normal, view), 0.0, 1.0), 3.0);
        float glints = pow(max(dot(normal, normalize(view + vec3(-0.36, 0.58, 0.38))), 0.0), 16.0);
        float foam = (1.0 - smoothstep(0.04, 0.25, radius)) * (0.54 + 0.30 * crossings);
        float ripple = pow(max(0.0, sin(rolling)), 9.0) * spread * (1.0 - smoothstep(0.72, 0.99, radius));
        vec3 color = mix(vec3(0.014, 0.34, 0.46), vec3(0.008, 0.53, 0.60), 1.0 - radius * radius);
        color = mix(color, vec3(0.27, 0.67, 0.88), fresnel * 0.64);
        color += vec3(0.28, 0.64, 0.71) * (0.56 * ripple + 1.14 * foam + 0.53 * glints);
        color *= 1.0 - 0.28 * smoothstep(0.85, 1.0, radius);
        gl_FragColor = vec4(color, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  mesh(group, new T.CircleGeometry(.868, 64).rotateX(-Math.PI / 2), surface, 0, y + .194, z);

  const ring = new T.MeshBasicMaterial({ color: "#8cecff", toneMapped: false });
  mesh(group, new T.TorusGeometry(.885, .014, 5, 64).rotateX(-Math.PI / 2), ring, 0, y + .218, z);
  mesh(group, new T.CylinderGeometry(.057, .073, .085, 12), material("#537e87", .32, .65), 0, y + .184, z);

  const jet = new T.ShaderMaterial({
    uniforms: { time },
    transparent: true,
    depthWrite: false,
    vertexShader: waterVertex,
    fragmentShader: `
      uniform float time;
      varying vec2 vFountainUv;
      void main() {
        float height = vFountainUv.y;
        float ribbons = 0.5 + 0.5 * sin(vFountainUv.x * 25.133 + sin(height * 17.0 - time * 6.0) * 1.2);
        float bubbles = pow(max(0.0, sin(height * 45.0 - time * 16.0 + ribbons * 1.6)), 4.0);
        vec3 water = mix(vec3(0.22, 0.67, 0.93), vec3(0.78, 0.95, 1.0), ribbons * 0.46 + bubbles * 0.46);
        gl_FragColor = vec4(water, (0.76 + ribbons * 0.18) * (1.0 - smoothstep(0.74, 1.0, height)));
        #include <colorspace_fragment>
      }
    `,
  });
  const plume = [[.068, 0], [.051, .13], [.041, .41], [.045, .59], [.022, .76], [.005, .86]];
  mesh(group, new T.LatheGeometry(plume.map(([radius, height]) => new T.Vector2(radius, height)), 16), jet, 0, y + .202, z);
  return time;
}
