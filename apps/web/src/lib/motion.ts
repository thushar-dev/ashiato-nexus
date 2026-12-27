// Shared easing, timing and spring settings for page transitions and navigation.
export const MOTION_EASE = [0.22, 1, 0.36, 1] as const;

export const MOTION_DURATIONS = {
  control: 0.15,
  panel: 0.24,
  narrative: 0.52,
} as const;

export const NAV_SPRING = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 34,
};

export const HERO_CONTAINER = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.04,
    },
  },
};

export const HERO_ITEM = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: MOTION_DURATIONS.narrative,
      ease: MOTION_EASE,
    },
  },
};
