import { useState, useEffect, createElement } from 'react';
import { getAnimation } from './animations.js';
import type { AnimationType, BrailleNativeProps } from './types.js';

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
  fontSize = 24,
  style,
}: BrailleNativeProps) {
  const frame = useBraille(type, speed);

  // Use require to avoid type conflicts between @types/react and react-native's bundled types.
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { Text } = require('react-native') as { Text: React.ComponentType<Record<string, unknown>> };

  return createElement(Text, {
    style: [
      { fontFamily: 'monospace', lineHeight: fontSize * 1.1 },
      color ? { color } : undefined,
      fontSize ? { fontSize } : undefined,
      style,
    ],
  }, frame);
}

export { getAnimation, getAnimationTypes } from './animations.js';
export type { AnimationType, BrailleAnimation, BrailleNativeProps } from './types.js';
