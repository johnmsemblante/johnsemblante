import { destinations, type Destination } from "./destinations";

export const shoreX = 22;
export const shoreZ = 17.4;
export const waterLevel = -2.72;

export const coastProfile = /* glsl */ `
  1. + .092*cos(3.*angle-.65) + .049*sin(5.*angle+.2) + .023*cos(9.*angle-1.6)
  - .105*exp(-18.*pow(abs(sin((angle-1.28)*.5)),2.)) + .07*exp(-28.*pow(abs(sin((angle-1.94)*.5)),2.))
`;

export function shoreRadius(a: number) {
  return 1 + .092 * Math.cos(3 * a - .65) + .049 * Math.sin(5 * a + .2) + .023 * Math.cos(9 * a - 1.6)
    - .105 * Math.exp(-18 * Math.sin((a - 1.28) / 2) ** 2) + .07 * Math.exp(-28 * Math.sin((a - 1.94) / 2) ** 2);
}

export function coastline(angle: number, scale = 1) {
  const radius = shoreRadius(angle) * scale;
  return [Math.cos(angle) * shoreX * radius, Math.sin(angle) * shoreZ * radius] as const;
}

export function shoreDistance(x: number, z: number) {
  return Math.hypot(x / shoreX, z / shoreZ) - shoreRadius(Math.atan2(z / shoreZ, x / shoreX));
}

const elevations = { home: .15, work: .85, about: 2.15, ventures: .91, blog: .15, contact: .24 };
export const lotElevation = (destination: Destination) => elevations[destination.id];

function smooth(value: number) {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
}

export function groundHeight(x: number, z: number) {
  let y = .2 + .24 * Math.sin(x * .24 + z * .15) * Math.cos(z * .28) + .13 * Math.cos(x * .48 + z * .41);
  for (const dest of destinations) {
    const radius = dest.id === "home" ? Math.hypot(x, z - .1) - 5.65
      : Math.max(Math.abs(x - dest.x) - (dest.id === "ventures" ? 4.12 : 3.7), Math.abs(z - dest.z) - 2.85);
    y += (lotElevation(dest) - y) * (1 - smooth(radius / (dest.id === "about" ? 3.05 : 2.2)));
  }
  return y;
}
