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
  accent: '#5E6AD2', // Indigo Linear
  accentHover: '#6E7AD8',

  // Semantic
  success: '#10B981', // Emerald
  warning: '#F59E0B', // Amber
  error: '#FF4136', // Rouge vermillon torii
  grammar: '#FF8C42', // Orange grammar highlight

  // Input states
  inputDefault: '#87CEEB', // Sky blue (saisie)
  inputCorrect: '#10B981', // Green
  inputError: '#FF4136', // Rouge torii
  inputInactive: 'rgba(255, 255, 255, 0.4)',
  inputBorderActive: 'rgba(135, 206, 235, 0.6)',

  // WaniKani subject type colors
  radical: '#87CEEB', // Sky blue
  kanji: '#FF4136', // Rouge vermillon torii
  vocabulary: '#9333EA', // Violet néon

  // Home accent
  home: '#007B43', // Tokiwa-iro (vert pin japonais)

  // SRS Stage Colors (pastel variants for dashboard)
  srsApprentice: '#818CF8', // Indigo pastel
  srsGuru: '#A78BFA', // Violet pastel
  srsMaster: '#93C5FD', // Sky blue pastel
  srsEnlightened: '#FDE047', // Yellow pastel
  srsBurned: '#FCA5A1', // Rouge pastel

  // Mode indicators
  modeReview: 'rgba(255, 255, 255, 0.02)', // Très subtil, neutre
  modeLearn: 'rgba(94, 106, 210, 0.03)', // Légère teinte indigo

  // Sheen effect (for LiquidCard)
  sheen: 'rgba(255, 255, 255, 0.03)',

  // Panel overlays
  panelOverlay: 'rgba(0, 0, 0, 0.9)',
  panelOverlayDark: 'rgba(0, 0, 0, 0.95)',

  // Modal backdrop
  modalBackdrop: 'rgba(0, 0, 0, 0.5)',

  // Error box
  errorBackground: 'rgba(255, 65, 54, 0.1)',
  errorBorder: 'rgba(255, 65, 54, 0.3)',

  // Button variants
  buttonPrimarySurface: 'rgba(94, 106, 210, 0.12)',
  buttonPrimaryBorder: 'rgba(94, 106, 210, 0.3)',
  buttonPrimarySheen: 'rgba(94, 106, 210, 0.2)',
  buttonDestructiveSurface: 'rgba(255, 65, 54, 0.12)',
  buttonDestructiveBorder: 'rgba(255, 65, 54, 0.3)',
  buttonDestructiveSheen: 'rgba(255, 65, 54, 0.2)',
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
