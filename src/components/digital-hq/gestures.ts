type Gestures = { enabled: () => boolean; reset: () => void; start: () => void };

// Home/reset and click suppression only: the browser owns scroll and zoom.
export function attachWorkspaceGestures(element: HTMLElement, actions: Gestures) {
  let pointer: { id: number; x: number; y: number; dragged: boolean } | null = null;
  let suppressClickUntil = 0;
  function stage(target: EventTarget | null) {
    return target instanceof Element && !target.closest("button,select,input,textarea,dialog,a:not(.hq-hotspot)") && !!target.closest(".hq-canvas,.hq-hotspot");
  }
  function down(event: PointerEvent) {
    if (event.button !== 0 || !event.isPrimary || !actions.enabled() || !stage(event.target)) return;
    suppressClickUntil = 0; pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, dragged: false };
  }
  function move(event: PointerEvent) {
    if (pointer?.id === event.pointerId && Math.hypot(event.clientX - pointer.x, event.clientY - pointer.y) > 6) pointer.dragged = true;
  }
  function up(event: PointerEvent) {
    if (pointer?.id !== event.pointerId) return;
    if (pointer.dragged) suppressClickUntil = performance.now() + 400; pointer = null;
  }
  function clear() { pointer = null; }
  function click(event: MouseEvent) {
    if (event.detail !== 0 && performance.now() < suppressClickUntil && stage(event.target)) {
      suppressClickUntil = 0; event.preventDefault(); event.stopImmediatePropagation();
    }
  }
  function key(event: KeyboardEvent) {
    if (event.target === element && event.key === "Home" && !event.ctrlKey && !event.metaKey && actions.enabled()) {
      event.preventDefault(); actions.start(); actions.reset();
    }
  }
  element.addEventListener("pointerdown", down, true); element.addEventListener("pointermove", move, true);
  element.addEventListener("pointerup", up, true); element.addEventListener("pointercancel", clear, true);
  element.addEventListener("click", click, true); element.addEventListener("keydown", key);
  return () => {
    clear(); element.removeEventListener("pointerdown", down, true); element.removeEventListener("pointermove", move, true);
    element.removeEventListener("pointerup", up, true); element.removeEventListener("pointercancel", clear, true);
    element.removeEventListener("click", click, true); element.removeEventListener("keydown", key);
  };
}
