export const GROUNDED_SPRING = {
  type: 'spring' as const,
  stiffness: 380,
  damping: 34,
  mass: 0.9,
};

export const TAP_SCALE = {
  scale: 0.97,
};

export const SHEET_TRANSITION = GROUNDED_SPRING;
