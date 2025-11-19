/**
 * Liquid Sumi Design System - Color Palette
 *
 * Fusion of Linear Mobile aesthetics and Japanese philosophy (Ma, Shibui).
 * Target: iOS 26 Liquid Glass effect.
 */

// Background gradient (Encre profonde)
export const backgroundGradient = {
  colors: ['#0F1014', '#050507'] as const,
  start: { x: 0.5, y: 0 },
  end: { x: 0.5, y: 1 },
};

// Core palette
export const colors = {
  // Backgrounds
  background: '#0F1014',
  backgroundDeep: '#050507',

  // Surfaces (Glass)
  surface: 'rgba(255, 255, 255, 0.03)',
  surfaceHover: 'rgba(255, 255, 255, 0.05)',

  // Borders
  border: 'rgba(255, 255, 255, 0.08)',
  borderActive: 'rgba(255, 255, 255, 0.2)',

  // Text
  textPrimary: '#EDEDEF',
  textSecondary: '#8A8F98',
  textMuted: 'rgba(255, 255, 255, 0.4)',

  // Accents
  accent: '#5E6AD2',        // Indigo Linear
  accentHover: '#6E7AD8',

  // Semantic
  success: '#10B981',       // Emerald
  warning: '#F59E0B',       // Amber
  error: '#FF4136',         // Rouge vermillon torii

  // Input states
  inputDefault: '#87CEEB',  // Sky blue (saisie)
  inputCorrect: '#10B981',  // Green
  inputError: '#FF4136',    // Rouge torii

  // Mode indicators
  modeReview: 'rgba(255, 255, 255, 0.02)',   // Très subtil, neutre
  modeLearn: 'rgba(94, 106, 210, 0.03)',     // Légère teinte indigo

  // Sheen effect (for LiquidCard)
  sheen: 'rgba(255, 255, 255, 0.03)',
} as const;

// Blur intensities
export const blur = {
  card: 20,
  modal: 40,
  overlay: 60,
} as const;

// Border radius
export const radii = {
  sm: 12,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export type Colors = typeof colors;
export type BackgroundGradient = typeof backgroundGradient;
