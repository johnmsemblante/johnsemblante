import { destinations, type Destination } from "./destinations";

export const shoreX = 21.9;
export const shoreZ = 17.5;
export const waterLevel = -2.72;
export const terrainSectors = 160;
export const terrainRings = 64;
export const waterfallSites = [
  { angle: 1.17, width: 1.52, inlet: 1.63, reach: 1.02, sway: .14 },
  { angle: 2.14, width: 1.35, inlet: 1.44, reach: .94, sway: -.17 },
] as const;

const turn = Math.PI * 2;
const elevations = { home: .32, work: 1.24, about: 2.48, ventures: 1.18, blog: .12, contact: .22 };
export const lotElevation = (destination: Destination) => elevations[destination.id];

function lobe(angle: number, center: number, sharpness: number) {
  return Math.exp(-sharpness * Math.sin((angle - center) / 2) ** 2);
}

export function shoreRadius(angle: number) {
  const headlands = .115*lobe(angle,.62,30) + .123*lobe(angle,2.39,32) + .061*lobe(angle,3.57,26);
  const bays = .116*lobe(angle,1.43,35) + .073*lobe(angle,.11,34) + .063*lobe(angle,2.93,33);
  // Extend the coastal shoulders beside the outer lots while keeping the
  // waterfall coves and destination foundations on their existing grades.
  const shoulders = .079*lobe(angle,.14,36) + .081*lobe(angle,2.96,34);
  return .982 + headlands - bays + shoulders + .049*Math.cos(3*angle-.74) + .021*Math.sin(7*angle+.43);
}

export function coastline(angle: number, scale = 1) {
  const radius = shoreRadius(angle) * scale;
  return [Math.cos(angle) * shoreX * radius, Math.sin(angle) * shoreZ * radius] as const;
}

export const waterfallChannels = waterfallSites.map(site => {
  const [x, z] = coastline(site.angle);
  const [ax, az] = coastline(site.angle - .002), [bx, bz] = coastline(site.angle + .002);
  const length = Math.hypot(bx - ax, bz - az);
  const acrossX = (bx - ax) / length, acrossZ = (bz - az) / length;
  return { ...site, x, z, acrossX, acrossZ, outwardX: acrossZ, outwardZ: -acrossX };
});
export type WaterfallChannel = (typeof waterfallChannels)[number];

export function shoreDistance(x: number, z: number) {
  return Math.hypot(x / shoreX, z / shoreZ) - shoreRadius(Math.atan2(z / shoreZ, x / shoreX));
}

function smooth(value: number) {
  const t = Math.max(0, Math.min(1, value));
  return t*t*(3-2*t);
}

export function foundationDistance(destination: Destination, x: number, z: number) {
  if (destination.id === "home") return Math.hypot(x,z-.1)-5.83;
  const halfWidth = destination.id === "ventures" ? 3.93 : 3.57;
  return Math.max(Math.abs(x-destination.x)-halfWidth, Math.abs(z-destination.z)-2.79);
}

export function waterfallBed(x: number, z: number) {
  let blend = 0;
  for (const channel of waterfallChannels) {
    const dx = x - channel.x, dz = z - channel.z;
    const across = dx * channel.acrossX + dz * channel.acrossZ;
    const outward = dx * channel.outwardX + dz * channel.outwardZ;
    const widthFraction = Math.abs(across - channel.sway * .36) / (channel.width * .72);
    const bed = (1-smooth((widthFraction-.47)/.53)) * (1-smooth((-outward-channel.inlet*.48)/(channel.inlet*.77)));
    blend = Math.max(blend, bed);
  }
  return blend;
}

function designHeight(x: number, z: number) {
  const hill = (cx: number, cz: number, rx: number, rz: number) =>
    Math.exp(-(((x-cx)/rx)**2+((z-cz)/rz)**2));
  let y=.14+.62*hill(-7,-10,9,5)+.69*hill(8,-9,9,5)+.55*hill(0,-11,6,4)
    +.35*hill(-10,3,6,4)-.21*hill(1,14,8,3)+.33*hill(12,3,5,5);
  y+=.13*Math.sin(x*.45+z*.24)*Math.cos(z*.31)+.068*Math.sin(x*.85-z*.58);
  y-=waterfallBed(x,z)*.34;
  for(const destination of destinations) {
    const width=destination.id==="about"?4.25:destination.id==="home"?2.2:3.1;
    y+=(lotElevation(destination)-y)*(1-smooth(foundationDistance(destination,x,z)/width));
  }
  return y;
}

// The picker and placement sampler use the same piecewise planar triangles as
// the grass surface, so ribbons and props agree even between terrain vertices.
const rim = Array.from({length:terrainSectors+1},(_,i)=>coastline(i/terrainSectors*turn));
export const terrainHeights = new Float32Array((terrainRings+1)*(terrainSectors+1));
for(let ring=0;ring<=terrainRings;ring++) {
  const radius=ring/terrainRings;
  for(let i=0;i<=terrainSectors;i++) {
    const [x,z]=rim[i];
    terrainHeights[ring*(terrainSectors+1)+i]=designHeight(x*radius,z*radius);
  }
}

export function groundHeight(x: number,z: number) {
  const angle = (Math.atan2(z/shoreZ,x/shoreX)+turn)%turn;
  const i = Math.min(terrainSectors-1,Math.floor(angle/turn*terrainSectors));
  const [ax,az]=rim[i], [bx,bz]=rim[i+1];
  const det=ax*bz-az*bx;
  const a=(x*bz-z*bx)/det, b=(z*ax-x*az)/det;
  const distance=a+b;
  if (distance > 1.000001) return designHeight(x,z);
  const row=Math.min(terrainRings-1,Math.floor(Math.max(0,distance)*terrainRings));
  const stride=terrainSectors+1;
  const inner=row/terrainRings, outer=(row+1)/terrainRings;
  const outerWeight=Math.max(0,Math.min(1,(distance-inner)*terrainRings));
  const offset=row*stride+i;
  if (row === 0) return (1-outerWeight)*terrainHeights[offset]+a*terrainRings*terrainHeights[offset+stride]+b*terrainRings*terrainHeights[offset+stride+1];
  const outerB=Math.max(0,(b-(1-outerWeight)*inner)/outer);
  const innerB=(b-outerB*outer)/inner;
  return (1-outerWeight-innerB)*terrainHeights[offset]+innerB*terrainHeights[offset+1]
    +(outerWeight-outerB)*terrainHeights[offset+stride]+outerB*terrainHeights[offset+stride+1];
}

export function groundSlope(x: number,z: number) {
  const d=.18;
  return Math.hypot(groundHeight(x+d,z)-groundHeight(x-d,z),groundHeight(x,z+d)-groundHeight(x,z-d))/(2*d);
}
