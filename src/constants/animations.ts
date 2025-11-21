/**
 * Animation Constants
 *
 * Centralized animation durations, scales, and timing configurations.
 */

export const ANIMATION_SCALES = {
  INPUT_ACTIVE: 1.08,
  INPUT_INACTIVE: 0.92,
  OPACITY_INACTIVE: 0.35,
} as const;

export const ANIMATION_DURATIONS = {
  SHORT: 150,
  MEDIUM: 250,
  LONG: 350,
  CARD_FLIP: 300,
  HIGHLIGHT_FADE: 200,
  TOOLTIP_SLIDE: 250,
} as const;

export const ANIMATION_EASINGS = {
  SMOOTH: [0.4, 0.0, 0.2, 1],
  BOUNCE: [0.68, -0.55, 0.265, 1.55],
  EASE_IN: [0.4, 0.0, 1, 1],
  EASE_OUT: [0.0, 0.0, 0.2, 1],
} as const;

