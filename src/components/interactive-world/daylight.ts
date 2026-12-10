import * as T from "three";

export const sunPosition = [-38, 24, 16] as const;
export const sunTint = "#ffdbab";
export const sunDirection = { value: new T.Vector3(...sunPosition).normalize() };

export const daylightUniforms = {
  daylightSun: sunDirection,
  daylightHorizon: { value: new T.Color("#a1bdd4") },
  daylightZenith: { value: new T.Color("#397bbd") },
  daylightWarm: { value: new T.Color("#ffcd9f") },
};

// Evaluate the same blue-to-warm gradient for the sky, sea and glazing.
export const daylightShader = /* glsl */ `
  uniform vec3 daylightSun, daylightHorizon, daylightZenith, daylightWarm;
  float horizonWarmth(vec3 direction) {
    float towardSun = dot(normalize(direction.xz + vec2(.0001)), normalize(daylightSun.xz));
    return pow(max(0., towardSun), 2.5) * (1.-smoothstep(.08,.69,abs(direction.y)));
  }
  vec3 atmosphericColor(vec3 direction) {
    vec3 blue = mix(daylightHorizon, daylightZenith, smoothstep(.015,.72,direction.y));
    return mix(blue, daylightWarm, horizonWarmth(direction)*.56);
  }
`;
