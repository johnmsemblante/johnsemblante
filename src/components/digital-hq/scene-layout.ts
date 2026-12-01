// Shared contact dimensions. Approximately five scene units represent a metre;
// the room remains an authored composition rather than a measured room scan.
export const DESK_TOP_Y = 3.2;
export const DESK_MAT_TOP_Y = DESK_TOP_Y + .018;
// Every display is aimed individually at the seated interaction origin.
export const DISPLAY_VIEWPOINT = [0, 5.5, 5.2] as const;
export const DESK_LIFT = DESK_TOP_Y - 2.365;
export const LAPTOP_SCALE = .70;
export const LAPTOP_POSITION = [0, DESK_MAT_TOP_Y + .002, .55] as const;
export const SEATED_VIEWPOINT = DISPLAY_VIEWPOINT;
export const MONITOR_POSITION = [-3.65, DESK_TOP_Y, .75] as const;
// Ratios follow the 35.7 cm laptop: three 18 x 22 cm books, an 8 cm camera.
export const BOOK_SIZE = { width: .90, depth: 1.10, thicknesses: [.115, .100, .125] } as const;
export const BOOK_POSITION = [-2.10, DESK_MAT_TOP_Y + .002, 1.45] as const;
export const STORAGE_SIZE = { width: 1.08, height: .98, depth: 1.12 } as const;
export const STORAGE_POSITION = [-6.60, DESK_TOP_Y, 1.90] as const;
export const PHONE_POSITION = [4.35, DESK_TOP_Y, 2.45] as const;
export const CUP_POSITION = [2.05, DESK_MAT_TOP_Y, 1.70] as const;
export const LAMP_POSITION = [-5.10, DESK_TOP_Y, .55] as const;
export const LAMP_HEAD = [-.16, 1.80, -.72] as const;
export const LAMP_YAW = -.38;
export const LAMP_DIRECTION = [.02, -1, -.22] as const;
export const KEYBOARD_POSITION = [0, DESK_TOP_Y, 1.97] as const;
export const MOUSE_POSITION = [1.60, DESK_TOP_Y, 2.14] as const;
export function seatedYaw(position: readonly number[]) {
  return Math.atan2(SEATED_VIEWPOINT[0] - position[0], SEATED_VIEWPOINT[2] - position[2]);
}
// +Z is the front surface for the scene's display models.

export function displayYaw(position: readonly number[]) {
  return Math.atan2(DISPLAY_VIEWPOINT[0] - position[0], DISPLAY_VIEWPOINT[2] - position[2]);
}
export const PHONE_SIZE = { width: .382, height: .795, depth: .041 } as const;
export const ARCADE_SCALE = [1.40, 1.55, 1.32] as const;
export const ARCADE_POSITION = [10.0, .35, -3.00] as const;
export const GALLERY_POSITION = [6.1, .35, -5.00] as const;
export const PORTRAIT_POSITION = [0, 7.80, -5.20] as const;
export const GALLERY_FEATURE_Y = 4.65;
export const TOOLS_POSITION = [4.55, DESK_TOP_Y, .20] as const;
export const TOOLS_YAW = displayYaw(TOOLS_POSITION);
export const CHAIR_SEAT_Y = 2.55;
export const CHAIR_UPPER_LIFT = (CHAIR_SEAT_Y - 2.426) / 1.2;
export const CHAIR_POSITION = [0, .134, 5.50] as const;
export const VENTURE_POSITION = [-6.10, 7.25, -5.10] as const;
