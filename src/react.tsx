import { useState, useEffect } from 'react';
import { getAnimation } from './animations.js';
import type { AnimationType, BrailleProps } from './types.js';

export function useBraille(type: AnimationType, speed = 1): string {
  const anim = getAnimation(type);
  const [frameIndex, setFrameIndex] = useState(0);

  useEffect(() => {
    setFrameIndex(0);
    if (anim.frames.length <= 1) return;
    const id = setInterval(() => {
      setFrameIndex((i) => (i + 1) % anim.frames.length);
    }, anim.interval / speed);
    return () => clearInterval(id);
  }, [type, speed]);

  return anim.frames[frameIndex % anim.frames.length];
}

export function Braille({
  type,
  speed = 1,
  color,
  fontSize,
  style,
  className,
}: BrailleProps) {
  const frame = useBraille(type, speed);

  return (
    <span
      className={className}
      style={{
        fontFamily: 'monospace',
        whiteSpace: 'pre',
        lineHeight: 1,
        display: 'inline-block',
        ...(color ? { color } : {}),
        ...(fontSize ? { fontSize } : {}),
        ...(style as React.CSSProperties),
      }}
    >
      {frame}
    </span>
  );
}

export { getAnimation, getAnimationTypes } from './animations.js';
export type { AnimationType, BrailleAnimation, BrailleProps } from './types.js';
