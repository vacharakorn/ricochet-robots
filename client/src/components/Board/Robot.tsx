import type { RobotColor } from '@ricochet/shared';

const COLOR_CLASSES: Record<RobotColor, string> = {
  red:    'bg-red-500 border-red-300',
  blue:   'bg-blue-500 border-blue-300',
  green:  'bg-green-500 border-green-300',
  yellow: 'bg-yellow-400 border-yellow-200',
};

interface Props {
  color: RobotColor;
  isTarget?: boolean;
  isSelected?: boolean;
}

export default function Robot({ color, isTarget, isSelected }: Props) {
  return (
    <div
      className={`
        w-[70%] h-[70%] rounded-full border-2 transition-all duration-150
        ${COLOR_CLASSES[color]}
        ${isTarget ? 'ring-2 ring-white ring-offset-1 ring-offset-transparent' : ''}
        ${isSelected ? 'scale-110 ring-4 ring-white ring-offset-2 ring-offset-gray-800' : ''}
      `}
    />
  );
}
