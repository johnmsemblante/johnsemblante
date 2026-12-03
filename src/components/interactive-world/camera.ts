import * as T from "three";
import { lotElevation } from "./ground";
import type { Destination } from "./destinations";

const overviewTarget = new T.Vector3(0, .72, .11);
// Moving back along the same sightline keeps the orthographic composition and
// leaves room for near foreground water in tall, narrow viewports.
const overviewPosition = new T.Vector3(1.15, 30, 51).sub(overviewTarget).multiplyScalar(1.7).add(overviewTarget);

export class IslandCamera {
  readonly camera = new T.OrthographicCamera(-1, 1, 1, -1, .1, 220);
  private target = overviewTarget.clone();
  private tilt = new T.Vector2();
  private travel: { path: T.CubicBezierCurve3; from: T.Vector3; to: T.Vector3; zoom: number; finalZoom: number; start: number; duration: number; done?: () => void } | undefined;
  private atDestination = false;
  private offset = new T.Vector3();
  private desired = new T.Vector3();
  private fitted = 1;

  constructor() { this.camera.position.copy(overviewPosition); this.camera.lookAt(this.target); }

  fit(width: number, height: number) {
    const ratio = width / height;
    this.fitted = Math.max(30.8, 49.4 / ratio) / 2;
    this.camera.left = -this.fitted * ratio;
    this.camera.right = this.fitted * ratio;
    this.camera.top = this.fitted;
    this.camera.bottom = -this.fitted;
    this.camera.updateProjectionMatrix();
  }

  point(x: number, y: number) { this.tilt.set(x, y); }

  move(now: number, destination: Destination | null, route: T.CatmullRomCurve3 | undefined, reduced: boolean, done?: () => void) {
    const current = this.camera.position.clone();
    const end = overviewPosition.clone();
    const look = overviewTarget.clone();
    let approach = end.clone().add(new T.Vector3(0, 5, 2));
    let finalZoom = 1;
    if (destination) {
      const angle = destination.id === "blog" || destination.id === "contact" ? -1 : 1;
      end.set(destination.x + (destination.x < 0 ? 4 : -4), 8.4, destination.z + angle * 10.5);
      look.set(destination.x, lotElevation(destination) + 1.34, destination.z);
      end.sub(look).multiplyScalar(2.45).add(look);
      const road = route?.getPointAt(.79);
      approach = road ? new T.Vector3(road.x, 14, road.z + angle * 10) : end.clone().add(new T.Vector3(2, 7, 4));
      finalZoom = this.fitted * 2 / 12;
    }
    this.atDestination = !!destination;
    this.point(0, 0);
    if (reduced) {
      this.travel = undefined;
      this.target.copy(look);
      this.camera.position.copy(end);
      this.camera.lookAt(look);
      this.camera.zoom = finalZoom;
      this.camera.updateProjectionMatrix();
      done?.();
      return;
    }
    this.travel = {
      path: new T.CubicBezierCurve3(current, current.clone().lerp(approach, .46).add(new T.Vector3(0, 3.1, 0)), approach, end),
      from: this.target.clone(), to: look, zoom: this.camera.zoom, finalZoom, start: now, duration: destination ? 1350 : 760, done,
    };
  }

  tick(now: number, elapsed: number) {
    const flight = this.travel;
    if (flight) {
      const linear = Math.min(1, (now - flight.start) / flight.duration);
      const eased = linear * linear * (3 - 2 * linear);
      flight.path.getPoint(eased, this.camera.position);
      this.target.lerpVectors(flight.from, flight.to, eased);
      this.camera.zoom = T.MathUtils.lerp(flight.zoom, flight.finalZoom, eased);
      this.camera.lookAt(this.target);
      this.camera.updateProjectionMatrix();
      if (linear === 1) { this.travel = undefined; flight.done?.(); }
      return;
    }
    if (this.atDestination) return;
    this.offset.set(this.tilt.x * 1.5, this.tilt.y * .95, 0);
    this.desired.copy(overviewPosition).add(this.offset);
    this.camera.position.lerp(this.desired, 1 - Math.exp(-elapsed * 5));
    this.camera.lookAt(this.target);
  }
}
