import { getAnimation, getAnimationTypes } from './animations.js';
import type { AnimationType, CliOptions } from './types.js';

export function startAnimation(
  type: AnimationType,
  options: CliOptions = {}
): () => void {
  const anim = getAnimation(type);
  const speed = options.speed ?? 1;
  const prefix = options.prefix ?? '';
  const suffix = options.suffix ?? '';
  let frame = 0;
  let firstRender = true;

  const lines = anim.frames[0].split('\n').length;

  // Hide cursor
  process.stdout.write('\x1B[?25l');

  const render = () => {
    if (!firstRender) {
      process.stdout.write(`\x1B[${lines}A`);
    }
    firstRender = false;

    const frameStr = anim.frames[frame % anim.frames.length];
    const frameLines = frameStr.split('\n');
    for (const line of frameLines) {
      process.stdout.write(`\x1B[2K${prefix}${line}${suffix}\n`);
    }
    frame++;
  };

  render();
  const id = setInterval(render, anim.interval / speed);

  return () => {
    clearInterval(id);
    process.stdout.write('\x1B[?25h');
  };
}

export function printFrame(type: AnimationType, frameIndex = 0): string {
  const anim = getAnimation(type);
  return anim.frames[frameIndex % anim.frames.length];
}

export { getAnimation, getAnimationTypes };
export type { AnimationType, BrailleAnimation, CliOptions } from './types.js';
