import type { MouseEvent as ReactMouseEvent } from "react";

export type WorkOrigin = { page: string; id: string };
export let pendingOrigin: WorkOrigin | undefined;

export function rememberOrigin(origin: WorkOrigin | undefined) {
  pendingOrigin = origin;
}

export function ordinaryClick(event: MouseEvent | ReactMouseEvent) {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}
