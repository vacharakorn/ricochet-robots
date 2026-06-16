import type { PlayerColor } from '@ricochet/shared';

/** Tailwind bg class for each robot color dot in DemoPanel / move history. */
export const ROBOT_BG: Record<string, string> = {
  red:    'bg-red-500',
  blue:   'bg-blue-500',
  green:  'bg-green-500',
  yellow: 'bg-yellow-400',
};

/** Tailwind text class for coloring robot labels. */
export const ROBOT_TEXT: Record<string, string> = {
  red:    'text-red-400',
  blue:   'text-blue-400',
  green:  'text-green-400',
  yellow: 'text-yellow-300',
  any:    'text-purple-400',
};

/** Tailwind bg class for each player avatar color. */
export const PLAYER_BG: Record<PlayerColor, string> = {
  cyan:   'bg-cyan-500',
  pink:   'bg-pink-500',
  lime:   'bg-lime-500',
  orange: 'bg-orange-500',
  violet: 'bg-violet-500',
  amber:  'bg-amber-500',
  teal:   'bg-teal-500',
  rose:   'bg-rose-500',
};

export const SYMBOLS: Record<string, string> = {
  moon: '🌙', sun: '☀️', star: '⭐', planet: '🪐', vortex: '🌀',
};
