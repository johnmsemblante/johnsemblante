// A production model is supplied separately, following docs/digital-hq-character.md.
export const characterConfig = {
  modelUrl: null as string | null,
  height: 4.8,
  rotation: 0,
  clips: { idle: "SeatedIdle", welcome: "Wave", introduce: "Introduce", work: "Typing", typing: "Typing", reading: "Read", point: "Point", gaming: "Game", contact: "LookPhone" } as Record<string, string>,
};
// Offline Blender/MPFB export; owner likeness review is still pending.
export const previewCharacterConfig = {
  modelUrl: "/models/digital-hq/john-seated-preview-v7.glb",
  // Keep the reviewed face/body scale as the groom bounds change.
  height: 6.495814068439494,
  floor: .35,
  position: [-.32, 0, .1] as const,
  clips: { idle: "SeatedIdle" } as Record<string, string>,
};
// Temporary geometry is never silently included in a release build.
export const previewCharacterEnabled = process.env.NODE_ENV === "development" || process.env.NEXT_PUBLIC_DIGITAL_HQ_PREVIEW === "true";
