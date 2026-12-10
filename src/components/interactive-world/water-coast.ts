import * as T from "three";
import { waterLevel } from "./ground";

const resolution = 256;
export const coastFieldExtent = 36;
export const coastFieldRange = 7;
const samples = Float64Array.from({ length: resolution }, (_, i) => ((i + .5) / resolution * 2 - 1) * coastFieldExtent);

function span(min: number, max: number) {
  const texel = (value: number) => ((value / coastFieldExtent + 1) * resolution - 1) / 2;
  return [Math.max(0, Math.ceil(texel(min))), Math.min(resolution - 1, Math.floor(texel(max)))] as const;
}

function section(geometry: T.BufferGeometry, transform?: T.Matrix4) {
  const edges: number[][] = [], position = geometry.getAttribute("position"), index = geometry.getIndex();
  const a = new T.Vector3(), b = new T.Vector3();
  for (let i = 0; i < (index?.count ?? position.count); i += 3) {
    const points: number[] = [];
    for (let j = 0; j < 3; j++) {
      const start = i + j, end = i + (j + 1) % 3;
      a.fromBufferAttribute(position, index ? index.getX(start) : start);
      b.fromBufferAttribute(position, index ? index.getX(end) : end);
      if (transform) { a.applyMatrix4(transform); b.applyMatrix4(transform); }
      if ((a.y <= waterLevel) === (b.y <= waterLevel)) continue;
      const t = (waterLevel - a.y) / (b.y - a.y);
      points.push(T.MathUtils.lerp(a.x, b.x, t), T.MathUtils.lerp(a.z, b.z, t));
    }
    if (points.length === 4) edges.push(points);
  }
  return edges;
}

function pack(value: number) {
  return Math.round(255 * T.MathUtils.clamp(value / coastFieldRange, 0, 1));
}

function rasterizeEdges(data: Uint8Array, edges: number[][], channel: number) {
  for (const [ax, az, bx, bz] of edges) {
    const [x0, x1] = span(Math.min(ax,bx) - coastFieldRange, Math.max(ax,bx) + coastFieldRange);
    const [z0, z1] = span(Math.min(az,bz) - coastFieldRange, Math.max(az,bz) + coastFieldRange);
    const vx = bx - ax, vz = bz - az, lengthSquared = vx * vx + vz * vz || 1;
    for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) {
      const px = samples[x] - ax, pz = samples[z] - az;
      const t = Math.max(0, Math.min(1, (px * vx + pz * vz) / lengthSquared));
      const i = (z * resolution + x) * 4 + channel;
      data[i] = Math.min(data[i], pack(Math.sqrt((px - t * vx) ** 2 + (pz - t * vz) ** 2)));
    }
  }
}

export function createCoastField(cliff: T.BufferGeometry, islets: readonly T.Mesh[]) {
  const data = new Uint8Array(resolution * resolution * 4).fill(255);
  const texture = new T.DataTexture(data, resolution, resolution, T.RGBAFormat);
  texture.magFilter = texture.minFilter = T.LinearFilter;
  const edges = section(cliff);
  rasterizeEdges(data, edges, 0);
  // Fill the main island interior by crossing its outline once per row.
  for (let y = 0; y < resolution; y++) {
    const z = samples[y], crossings: number[] = [];
    for (const [ax, az, bx, bz] of edges) {
      if ((az > z) !== (bz > z)) crossings.push(ax + (bx - ax) * (z - az) / (bz - az));
    }
    if (!crossings.length) continue;
    crossings.sort((a,b) => b - a);
    let crossing = 0;
    for (let x = resolution - 1; x >= 0; x--) {
      while (crossing < crossings.length && samples[x] < crossings[crossing]) crossing++;
      if (crossing % 2) data[(y * resolution + x) * 4] = 0;
    }
  }

  // Loose boulders keep their independent contact field in green.
  for (const islet of islets) {
    islet.updateWorldMatrix(true, false);
    rasterizeEdges(data, section(islet.geometry, islet.matrixWorld), 2);
  }
  texture.needsUpdate = true;

  return {
    texture,
    setRocks(objects: readonly T.Mesh[]) {
      // Approximate each model's waterline by a horizontal oval based on its
      // transformed bounds. The ocean shader breaks up the contact edges.
      const footprints: { x: number; z: number; rx: number; rz: number }[] = [];
      const instance = new T.Matrix4(), matrix = new T.Matrix4(), bounds = new T.Box3();
      for (const object of objects) {
        object.updateWorldMatrix(true, false);
        object.geometry.computeBoundingBox();
        const local = object.geometry.boundingBox!;
        const count = object instanceof T.InstancedMesh ? object.count : 1;
        for (let i = 0; i < count; i++) {
          instance.identity();
          if (object instanceof T.InstancedMesh) object.getMatrixAt(i, instance);
          bounds.copy(local).applyMatrix4(matrix.multiplyMatrices(object.matrixWorld, instance));
          if (bounds.min.y > waterLevel + .05 || bounds.max.y < waterLevel - .05) continue;
          const relative = (waterLevel - bounds.min.y) / (bounds.max.y - bounds.min.y);
          const breadth = .88 * Math.sqrt(Math.max(.12, 1 - (relative * 2 - 1) ** 2));
          footprints.push({ x: (bounds.min.x + bounds.max.x) / 2, z: (bounds.min.z + bounds.max.z) / 2,
            rx: Math.max(.12, (bounds.max.x - bounds.min.x) * .5 * breadth), rz: Math.max(.12, (bounds.max.z - bounds.min.z) * .5 * breadth) });
        }
      }
      for (let i = 1; i < data.length; i += 4) data[i] = 255;
      for (const { x: centerX, z: centerZ, rx, rz } of footprints) {
        const radius = Math.min(rx, rz), reach = 1 + coastFieldRange / radius;
        const [x0, x1] = span(centerX - rx * reach, centerX + rx * reach);
        const [z0, z1] = span(centerZ - rz * reach, centerZ + rz * reach);
        for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) {
          const dx = (samples[x] - centerX) / rx, dz = (samples[z] - centerZ) / rz;
          const i = (z * resolution + x) * 4 + 1;
          data[i] = Math.min(data[i], pack((Math.sqrt(dx * dx + dz * dz) - 1) * radius));
        }
      }
      texture.needsUpdate = true;
    },
  };
}
