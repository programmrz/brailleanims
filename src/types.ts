export type AnimationType =
  // Classic
  | 'dots'
  // Grid animations (4x8 = 2x2 braille chars)
  | 'snake' | 'rain' | 'wave' | 'pulse' | 'scan' | 'dna'
  | 'cascade' | 'orbit' | 'breathe' | 'checkerboard' | 'spiral'
  | 'sparkle' | 'bounce' | 'wipe' | 'heartbeat' | 'matrix'
  | 'clock' | 'firework' | 'loading' | 'zigzag'
  // Minigrid adaptations (6x8 = 3x2 braille chars)
  | 'x-plus' | 'arrow' | 'arrow-down' | 'spinner'
  | 'center-ripple' | 'full' | 'x-mark' | 'bars' | 'idle';

export interface BrailleAnimation {
  frames: string[];
  interval: number;
}

export interface BrailleProps {
  type: AnimationType;
  speed?: number;
  color?: string;
  fontSize?: number;
  style?: Record<string, unknown>;
  className?: string;
}

export interface BrailleNativeProps {
  type: AnimationType;
  speed?: number;
  color?: string;
  fontSize?: number;
  style?: unknown;
}

export interface CliOptions {
  speed?: number;
  prefix?: string;
  suffix?: string;
}
