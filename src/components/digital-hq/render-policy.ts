import type { Quality } from "./objects";

// Bound scene pixels; semantic HTML and text retain native browser resolution.
export function scenePixelRatio(quality: Quality, width: number, height: number, deviceRatio: number) {
  const cap = quality === "ultra" ? 1.5 : quality === "high" ? 1.25 : quality === "medium" ? 1.1 : 1;
  const pixels = quality === "ultra" ? 4_000_000 : quality === "high" ? 2_200_000 : quality === "medium" ? 1_600_000 : 1_000_000;
  return Math.max(.25, Math.min(deviceRatio, cap, Math.sqrt(pixels / Math.max(1, width * height))));
}

// Ignore demand-loop idle gaps; assess consecutive frames during real motion.
export class MotionBudget {
  private samples:number[]=[];
  sample(seconds:number,moving:boolean,quality:Quality):Quality|null {
    if(!moving || seconds<=0 || seconds>=.75){this.samples=[];return null;}
    this.samples.push(seconds);
    if(this.samples.length<12)return null;
    const slow=this.samples.filter(value=>value>.025).length;this.samples=[];
    return slow>=8 ? quality==="ultra"?"high":quality==="high"?"medium":quality==="medium"?"low":null : null;
  }
}
