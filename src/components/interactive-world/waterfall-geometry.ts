import { groundHeight, waterLevel, type WaterfallChannel } from "./ground";

// The first fifth follows the sampled terrain. The rest rolls down from the lip.
export const waterfallLip = .20;

export function waterfallPoint(channel: WaterfallChannel, across: number, progress: number) {
  const drop = Math.max(0, (progress - waterfallLip) / (1 - waterfallLip));
  const width = channel.width * (.88 + .32 * drop);
  const center = channel.sway * (.28 + .72 * drop);
  const bow = .145 * (1 - 4 * across * across) * Math.sin(Math.PI * drop);
  const lateral = across * width + center;
  const lip = .19;
  const run = progress < waterfallLip ? -channel.inlet + (channel.inlet + lip) * progress / waterfallLip
    : lip + (channel.reach - lip) * drop + bow;
  const x = channel.x + channel.outwardX * run + channel.acrossX * lateral;
  const z = channel.z + channel.outwardZ * run + channel.acrossZ * lateral;
  if (progress < waterfallLip) return { x, y: groundHeight(x, z) + .051, z };
  const lipAcross = across * channel.width * .88 + channel.sway * .28;
  const edgeX = channel.x + channel.outwardX * lip + channel.acrossX * lipAcross;
  const edgeZ = channel.z + channel.outwardZ * lip + channel.acrossZ * lipAcross;
  const top = groundHeight(edgeX, edgeZ) + .051;
  const y = top + (waterLevel - .08 - top) * drop ** 1.26;
  return { x, y, z };
}
