import * as T from "three";
import { lotElevation } from "./ground";
import type { Destination } from "./destinations";

const overviewTarget = new T.Vector3(0, .76, .11);

export class IslandCamera {
  readonly camera = new T.OrthographicCamera(-1, 1, 1, -1, .1, 220);
  private target = overviewTarget.clone();
  private overviewPosition = new T.Vector3();
  private tilt = new T.Vector2();
  private travel: { path: T.CubicBezierCurve3; from: T.Vector3; to: T.Vector3; fromHeight: number; fromSplit: number; start: number; duration: number; done?: () => void } | undefined;
  private atDestination: Destination | null = null;
  private offset = new T.Vector3();
  private desired = new T.Vector3();
  private fitted = 1;
  private aspect = 1;
  private stacked = false;
  private split = 0;

  fit(width: number, height: number) {
    const visibleHeight = 2 * this.fitted / this.camera.zoom;
    this.aspect = width / height;
    this.stacked = width < 900 || height < 600;
    // The shallower desktop view exposes more façade. Portrait needs a steeper
    // sightline to keep ocean in frame behind the controls.
    const landscape = T.MathUtils.smoothstep(this.aspect, .75, 1.2);
    const ultrawide = T.MathUtils.smoothstep(this.aspect, 1.65, 2.45);
    this.overviewPosition
      .set(T.MathUtils.lerp(1.15, 4.15, landscape), T.MathUtils.lerp(26, 20.5, landscape) - 1.8 * ultrawide, 51)
      .sub(overviewTarget).multiplyScalar(1.7).add(overviewTarget);
    if (!this.atDestination) {
      if (this.travel) this.travel.path.v3.copy(this.overviewPosition);
      else {
        this.camera.position.copy(this.overviewPosition);
        this.camera.lookAt(this.target);
      }
    }
    // Fit the island by width, with a height floor for the upper terrace and falls.
    const overviewWidth = T.MathUtils.lerp(50.2, 53.8, ultrawide);
    this.fitted = Math.max(21.8, overviewWidth / this.aspect) / 2;
    this.camera.zoom = 2 * this.fitted / (this.travel ? visibleHeight : this.destinationHeight());
    this.updateFrustum();
  }

  private updateFrustum() {
    const halfWidth = this.fitted * this.aspect;
    // The Home panel covers the right 52% on desktop and the bottom 61% on phones.
    const x = this.stacked ? 0 : halfWidth * .52 * this.split / this.camera.zoom;
    const y = this.stacked ? -this.fitted * .61 * this.split / this.camera.zoom : 0;
    this.camera.left = x - halfWidth;
    this.camera.right = x + halfWidth;
    this.camera.top = y + this.fitted;
    this.camera.bottom = y - this.fitted;
    this.camera.updateProjectionMatrix();
  }

  private destinationHeight() {
    if (!this.atDestination) return 2 * this.fitted;
    // Keep the whole building in frame on portrait screens.
    if (this.atDestination.id === "home") {
      return this.stacked ? Math.max(22, 12.5 / this.aspect) : Math.max(12.7, 13 / (.48 * this.aspect));
    }
    return Math.max(12, 10.6 / this.aspect);
  }

  point(x: number, y: number) { this.tilt.set(x, y); }

  move(now: number, destination: Destination | null, route: T.CatmullRomCurve3 | undefined, reduced: boolean, done?: () => void) {
    const current = this.camera.position.clone();
    const end = this.overviewPosition.clone();
    const look = overviewTarget.clone();
    let approach = end.clone().add(new T.Vector3(0, 5, 2));
    if (destination) {
      const elevation = lotElevation(destination);
      const home = destination.id === "home";
      end.set(destination.x + (home ? 2.75 : destination.x < 0 ? 4 : -4), elevation + 6.15, destination.z + (home ? 13.2 : 10.5));
      look.set(destination.x, elevation + 1.26, destination.z + (home ? 2.45 : 0));
      end.sub(look).multiplyScalar(2.45).add(look);
      const road = route?.getPointAt(.79);
      approach = road ? new T.Vector3(road.x, 13, road.z + 10) : end.clone().add(new T.Vector3(2, 7, 4));
    }
    this.atDestination = destination;
    this.point(0, 0);
    if (reduced) {
      this.travel = undefined;
      this.target.copy(look);
      this.camera.position.copy(end);
      this.camera.lookAt(look);
      this.camera.zoom = 2 * this.fitted / this.destinationHeight();
      this.split = destination?.id === "home" ? 1 : 0;
      this.updateFrustum();
      done?.();
      return;
    }
    this.travel = {
      path: new T.CubicBezierCurve3(current, current.clone().lerp(approach, .46).add(new T.Vector3(0, 3.1, 0)), approach, end),
      from: this.target.clone(), to: look, fromHeight: 2 * this.fitted / this.camera.zoom,
      fromSplit: this.split, start: now, duration: destination ? 1350 : 760, done,
    };
  }

  tick(now: number, elapsed: number) {
    const flight = this.travel;
    if (flight) {
      const linear = Math.min(1, (now - flight.start) / flight.duration);
      const eased = linear * linear * (3 - 2 * linear);
      flight.path.getPoint(eased, this.camera.position);
      this.target.lerpVectors(flight.from, flight.to, eased);
      this.camera.zoom = 2 * this.fitted / T.MathUtils.lerp(flight.fromHeight, this.destinationHeight(), eased);
      this.camera.lookAt(this.target);
      this.split = T.MathUtils.lerp(flight.fromSplit, this.atDestination?.id === "home" ? 1 : 0, eased);
      this.updateFrustum();
      if (linear === 1) { this.travel = undefined; flight.done?.(); }
      return;
    }
    if (this.atDestination) return;
    this.offset.set(this.tilt.x * 1.5, this.tilt.y * .95, 0);
    this.desired.copy(this.overviewPosition).add(this.offset);
    this.camera.position.lerp(this.desired, 1 - Math.exp(-elapsed * 5));
    this.camera.lookAt(this.target);
  }
}
