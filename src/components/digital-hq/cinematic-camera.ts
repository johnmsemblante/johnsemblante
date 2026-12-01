import * as T from "three";
import { hqObjects, overview, type SectionId } from "./objects";
import { frameStudio, studioHeadTilt, studioRender } from "./render-config";

export type NavigationPhase = "idle" | "transitioning" | "focused" | "content" | "returning";
// One camera owner. New requests start at the current pose, including mid-flight.
export class CinematicCamera {
  phase: NavigationPhase = "idle";
  destination: SectionId | null = null;
  private elapsed = 0;
  private duration = 1.55;
  private path: T.CubicBezierCurve3 | null = null;
  private startTarget = new T.Vector3();
  private endTarget = new T.Vector3();
  private startFov = studioRender.fov as number;
  private endFov = studioRender.fov as number;
  private head = new T.Vector2();
  private direction = new T.Vector3();
  private neutral = new T.Vector2();
  private entranceRemaining=0;

  enter(reduced:boolean) { this.entranceRemaining=reduced?0:.9; }

  // Idle orientation and travel share one camera owner. There is no free orbit.
  updateIdle(delta: number, reduced: boolean, pointer: T.Vector2, position: T.Vector3, neutralTarget: T.Vector3, camera: T.PerspectiveCamera, target: T.Vector3) {
    const ease = reduced ? 1 : 1 - Math.exp(-Math.min(delta, .1) * studioHeadTilt.damping);
    this.head.lerp(reduced ? this.neutral : pointer, ease);
    this.direction.subVectors(neutralTarget, position);
    const distance = this.direction.length(); this.direction.normalize();
    const yaw = Math.atan2(this.direction.x, -this.direction.z) + this.head.x * studioHeadTilt.yaw;
    const pitch = Math.asin(this.direction.y) - this.head.y * studioHeadTilt.pitch;
    this.direction.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
    camera.position.copy(position); target.copy(position).addScaledVector(this.direction, distance);
    this.entranceRemaining=reduced?0:Math.max(0,this.entranceRemaining-Math.min(Math.max(0,delta),.1));
    const u=this.entranceRemaining/.9,entrance=u*u*(3-2*u);
    camera.position.z+=entrance*.60;camera.position.y+=entrance*.12;
    camera.up.set(0, 1, 0); camera.lookAt(target);
    return this.entranceRemaining>0 || this.head.distanceToSquared(reduced ? this.neutral : pointer) > .000001;
  }

  begin(id: SectionId | null, camera: T.PerspectiveCamera, target: T.Vector3, width: number, height: number) {
    this.entranceRemaining=0;
    const item = hqObjects.find(object => object.id === id);
    const end = new T.Vector3(...(item?.camera.position ?? overview.position));
    this.endTarget.set(...(item?.camera.target ?? overview.target));
    frameStudio(width, height, end, this.endTarget, !!item);
    const controls = item?.camera.controls;
    // The overhead bridge clears the tall chair and desktop on every return.
    const first = controls ? new T.Vector3(...controls[0]) : new T.Vector3(camera.position.x, Math.max(8.8, camera.position.y), Math.max(8.8, camera.position.z));
    const second = controls ? new T.Vector3(...controls[1]) : new T.Vector3(end.x, Math.max(8.8, end.y), Math.max(12, end.z - 3));
    this.path = new T.CubicBezierCurve3(camera.position.clone(), first, second, end);
    this.path.arcLengthDivisions = 160; this.path.updateArcLengths();
    this.startTarget.copy(target); this.startFov = camera.fov; this.endFov = item?.camera.fov ?? studioRender.fov;
    this.head.set(0, 0);
    this.duration = item?.camera.duration ?? 1.55; this.elapsed = 0;
    this.destination = id; this.phase = id ? "transitioning" : "returning";
  }

  update(delta: number, reduced: boolean, camera: T.PerspectiveCamera, target: T.Vector3) {
    if (!this.path) return false;
    // Preserve real travel duration at 15–30fps instead of stretching the path.
    this.elapsed += Math.max(0, Math.min(delta, .25));
    const t = reduced ? 1 : Math.min(1, this.elapsed / this.duration);
    const positionEase = t * t * t * (t * (t * 6 - 15) + 10);
    const lookEase = t * t * (3 - 2 * t);
    this.path.getPointAt(positionEase, camera.position);
    target.lerpVectors(this.startTarget, this.endTarget, lookEase);
    camera.fov = T.MathUtils.lerp(this.startFov, this.endFov, lookEase); camera.updateProjectionMatrix();
    camera.up.set(0, 1, 0); camera.lookAt(target);
    if (t < 1) return true;
    this.path = null; this.phase = this.destination ? "focused" : "idle";
    return false;
  }

  get travelling() { return this.path !== null; }
  showContent() { if (this.phase === "focused") this.phase = "content"; }
}
