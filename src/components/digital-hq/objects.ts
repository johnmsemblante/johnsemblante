import { MONITOR_POSITION, STORAGE_POSITION, PHONE_POSITION, ARCADE_POSITION, GALLERY_POSITION, VENTURE_POSITION, TOOLS_POSITION, PORTRAIT_POSITION } from "./scene-layout";
import { studioOverview } from "./render-config";

export type Quality = "ultra" | "high" | "medium" | "low";
type Vector = readonly [number, number, number];
type ObjectDefinition = {
  id: string; label: string; name: string; icon: string; href: string; accent: string;
  model: string; position: Vector; anchor: Vector; preview: readonly [number, number];
  camera: { position: Vector; target: Vector; controls: readonly [Vector, Vector]; duration: number; fov: number; preferredDistance: number }; hover: "lift" | "tilt";
  selection: "rise" | "activate" | "open"; character: string; source: string;
};

// One catalogue drives physical models, raycasting, HTML navigation and content.
export const hqObjects = [
  { id: "work", label: "My Works", name: "The build workstation", icon: "code", href: "/work/", accent: "#ffc177", model: "workstation-tower", position: STORAGE_POSITION, anchor: [-6.35,3.85,2.35], preview: [10.71,75.27], camera: {position: [-6.3,5,6.8],target: [-6.6,4.15,1.9],controls: [[-4.9,8.4,10.1],[-5.8,6.9,6.6]],duration: 1.55,fov: 44,preferredDistance: 4.98}, hover: "tilt", selection: "rise", character: "work", source: "buildWorks" },
  { id: "skills", label: "Skills", name: "Behind the builds", icon: "layers", href: "/about/", accent: "#69cfff", model: "curved-monitor", position: MONITOR_POSITION, anchor: [-3.55,4.4,1.2], preview: [30.06,65.52], camera: {position: [-2.8,6.1,6.6],target: [-2.9,5.1,0.6],controls: [[-2.6,8.5,10],[-2.8,7,7.4]],duration: 1.55,fov: 44,preferredDistance: 6.08}, hover: "lift", selection: "activate", character: "typing", source: "profile" },
  { id: "ventures", label: "Ventures", name: "Travel, photography & coffee", icon: "grid", href: "/ventures/", accent: "#ffb977", model: "venture-collection", position: VENTURE_POSITION, anchor: [-6.05,7.3,-4.4], preview: [26.48,34.24], camera: {position: [-5.05,8.9,1.9],target: [-5.4,8.55,-4.9],controls: [[-2.95,9.5,9.4],[-4.95,9.8,4.2]],duration: 1.55,fov: 44,preferredDistance: 6.82}, hover: "lift", selection: "activate", character: "point", source: "buildVentures" },
  { id: "blog", label: "Blog", name: "Notes from the work", icon: "book", href: "/blog/", accent: "#f7c78d", model: "studio-bookcase", position: GALLERY_POSITION, anchor: [5.9,7.45,-4.05], preview: [73.47,33.26], camera: {position: [5,7.6,1.25],target: [6.6,6.8,-4.85],controls: [[3.3,9.1,9.35],[4.9,8.6,4.25]],duration: 1.55,fov: 44,preferredDistance: 6.36}, hover: "lift", selection: "open", character: "reading", source: "buildBlogPosts" },
  { id: "tools", label: "Tools", name: "The utility workspace", icon: "tool", href: "/tools/", accent: "#ffe0ac", model: "precision-toolkit", position: TOOLS_POSITION, anchor: [4.45,4.3,0.6], preview: [73.71,64.67], camera: {position: [3.85,5.8,4.95],target: [5.1,4.05,0.2],controls: [[2.55,8.4,9.55],[3.65,7.1,6.75]],duration: 1.55,fov: 44,preferredDistance: 5.21}, hover: "tilt", selection: "open", character: "point", source: "publishedTools" },
  { id: "arcade", label: "Games", name: "After hours arcade", icon: "game", href: "/games/neon-dash/", accent: "#ee70ff", model: "arcade", position: ARCADE_POSITION, anchor: [8.7,4.55,-1.6], preview: [89.32,57.37], camera: {position: [6.5,6.6,4.9],target: [9.3,4.65,-2.7],controls: [[4.2,9,9.4],[6.4,8,6.6]],duration: 1.55,fov: 44,preferredDistance: 8.33}, hover: "lift", selection: "activate", character: "gaming", source: "publishedTools:neon-dash" },
  { id: "contact", label: "Contact", name: "Let’s work together", icon: "mail", href: "/contact/", accent: "#ffc368", model: "phone", position: PHONE_POSITION, anchor: [4.35,3.3,3], preview: [78.43,84.31], camera: {position: [2.95,4.9,6.25],target: [4.85,3.8,2.45],controls: [[2.25,8.5,10.75],[3.35,6.4,8.15]],duration: 1.55,fov: 44,preferredDistance: 4.39}, hover: "lift", selection: "rise", character: "contact", source: "profile:contact" },
  { id: "about", label: "About Me", name: "Meet the developer", icon: "person", href: "/about/", accent: "#ffca8b", model: "framed-portrait", position: PORTRAIT_POSITION, anchor: [0,5.05,-4.9], preview: [50,48.99], camera: {position: [-0.4,8,5.8],target: [0.8,7.65,-5.2],controls: [[-1.2,9.2,10.2],[-0.7,9.2,8]],duration: 1.55,fov: 44,preferredDistance: 11.07}, hover: "lift", selection: "activate", character: "introduce", source: "profile" },
] as const satisfies readonly ObjectDefinition[];
export type SectionId = typeof hqObjects[number]["id"];
export type HQCard = { title: string; description: string; href: string; image?: string; meta?: string };
export type HQContent = Record<SectionId, { description: string; cards: HQCard[] }>;
export const overview: { position: Vector; target: Vector } = studioOverview;
export function initialQuality(input: { width: number; reducedMotion: boolean; saveData: boolean; slowConnection: boolean; cores: number }): Quality {
  if (input.saveData || input.slowConnection || input.reducedMotion || input.width < 760) return "low";
  // CPU core count does not predict GPU throughput. Start desktop/tablet Auto
  // at the balanced tier; explicit High/Ultra remain available to the visitor.
  return input.cores <= 2 ? "low" : "medium";
}
export function readMode(value: string | null): "interactive" | "classic" { return value === "classic" ? "classic" : "interactive"; }
