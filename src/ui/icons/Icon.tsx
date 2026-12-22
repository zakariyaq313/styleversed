/** Line icons from the approved design: 24-unit grid, round caps, drawn in currentColor. */
const PATHS = {
  lookbook: ['M5 4h10v16l-5-4-5 4z', 'M15 4h4v13'],
  sun: [
    'M12 3v2M12 19v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M3 12h2M19 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
  ],
  moon: ['M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z'],
  'arrow-right': ['M5 12h14M13 6l6 6-6 6'],
  'arrow-left': ['M19 12H5M11 6l-6 6 6 6'],
  check: ['M5 12.5l4.5 4.5L19 7.5'],
  search: ['M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14zM20 20l-4-4'],
  star: ['M12 3l2.4 5.6L20 9.3l-4.6 3.9 1.4 5.8L12 16l-4.8 3 1.4-5.8L4 9.3l5.6-.7z'],
  chevron: ['M6 9l6 6 6-6'],
  'chevron-right': ['M9 6l6 6-6 6'],
  'chevron-left': ['M15 6l-6 6 6 6'],
  seal: ['M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18z', 'M8 12.5l2.7 2.7L16 9.6'],
  close: ['M6 6l12 12M18 6L6 18'],
  issue: ['M12 6v8M12 18h.01'],
  warning: ['M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18z', 'M12 7.5v5.5M12 16.5v.5'],
  plus: ['M12 5v14M5 12h14'],
  heart: ['M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z'],
  share: ['M12 15V4M8 8l4-4 4 4M5 13v6h14v-6'],
  copy: ['M8 8h12v12H8z', 'M16 8V4H4v12h4'],
  download: ['M12 4v11M7 10l5 5 5-5M5 20h14'],
  turning: ['M12 3a9 9 0 1 0 9 9'],
  jacket: ['M9 4l3 5 3-5', 'M9 4L4.5 6.5 4 20h16l-.5-13.5L15 4', 'M12 9v11'],
  shirt: ['M9 4L3.5 7 5 11l2-.8V20h10v-9.8l2 .8 1.5-4L15 4c-.5 1.8-1.6 2.6-3 2.6S9.5 5.8 9 4z'],
  drop: ['M12 3.5s6 6.2 6 10.5a6 6 0 0 1-12 0c0-4.3 6-10.5 6-10.5z'],
  'not-these': ['M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17z', 'M6 6l12 12'],
  sliders: [
    'M4 7h10M18 7h2M4 17h4M12 17h8',
    'M16 5a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM10 15a2 2 0 1 1 0 4 2 2 0 0 1 0-4z',
  ],
} as const;

export type IconName = keyof typeof PATHS;

/** Every icon's name, for the Icons page in Storybook. */
export const ICON_NAMES = Object.keys(PATHS) as IconName[];

interface IconProps {
  name: IconName;
  size: number;
  /** Stroke width in grid units: 1.6 for outline icons, 2 or more for arrows and ticks. */
  weight?: number;
  className?: string;
}

/** Decorative: the control carrying the icon gives the accessible name. */
export function Icon({ name, size, weight = 1.6, className }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={weight}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {PATHS[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
