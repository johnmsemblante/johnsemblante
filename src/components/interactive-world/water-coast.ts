import * as T from "three";
import { waterLevel } from "./ground";

const resolution = 256;
export const coastFieldExtent = 32;
export const coastFieldRange = 7;

function section(geometry: T.BufferGeometry) {
  const edges: number[][] = [], position = geometry.getAttribute("position"), index = geometry.getIndex()!;
  for (let i = 0; i < index.count; i += 3) {
    const points: number[] = [];
    for (let j = 0; j < 3; j++) {
      const a = index.getX(i + j), b = index.getX(i + (j + 1) % 3);
      const ya = position.getY(a), yb = position.getY(b);
      if ((ya <= waterLevel) === (yb <= waterLevel)) continue;
      const t = (waterLevel - ya) / (yb - ya);
      points.push(T.MathUtils.lerp(position.getX(a), position.getX(b), t), T.MathUtils.lerp(position.getZ(a), position.getZ(b), t));
    }
    if (points.length === 4) edges.push(points);
  }
  return edges;
}

function pack(value: number) {
  return Math.round(255 * T.MathUtils.clamp(value / coastFieldRange, 0, 1));
}

export function createCoastField(cliff: T.BufferGeometry) {
  const data = new Uint8Array(resolution * resolution * 4);
  const texture = new T.DataTexture(data, resolution, resolution, T.RGBAFormat);
  texture.magFilter = texture.minFilter = T.LinearFilter;
  const edges = section(cliff);
  const world = (i: number) => ((i + .5) / resolution * 2 - 1) * coastFieldExtent;
  for (let y = 0; y < resolution; y++) {
    const z = world(y);
    for (let x = 0; x < resolution; x++) {
      const wx = world(x);
      let nearest = coastFieldRange ** 2, inside = false;
      for (const [ax, az, bx, bz] of edges) {
        const vx = bx - ax, vz = bz - az, px = wx - ax, pz = z - az;
        if ((az > z) !== (bz > z) && wx < ax + vx * (z - az) / vz) inside = !inside;
        if (Math.abs(px) > coastFieldRange + 1 || Math.abs(pz) > coastFieldRange + 1) continue;
        const t = Math.max(0, Math.min(1, (px * vx + pz * vz) / (vx * vx + vz * vz || 1)));
        nearest = Math.min(nearest, (px - t * vx) ** 2 + (pz - t * vz) ** 2);
      }
      const i = (y * resolution + x) * 4;
      data[i] = inside ? 0 : pack(Math.sqrt(nearest));
      data[i + 1] = 255;
      data[i + 3] = 255;
    }
  }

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
      for (let y = 0; y < resolution; y++) for (let x = 0; x < resolution; x++) {
        const wx = world(x), wz = world(y);
        let distance = coastFieldRange;
        for (const rock of footprints) {
          const dx = wx - rock.x, dz = wz - rock.z;
          distance = Math.min(distance, Math.max(0, Math.hypot(dx / rock.rx, dz / rock.rz) - 1) * Math.min(rock.rx, rock.rz));
        }
        data[(y * resolution + x) * 4 + 1] = pack(distance);
      }
      texture.needsUpdate = true;
    },
  };
}
