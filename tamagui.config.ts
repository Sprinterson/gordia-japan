import { config as configBase } from '@tamagui/config/v3'
import { createTamagui, createFont, createTokens } from 'tamagui'

/**
 * Liquid Sumi Design System
 * Fusion of Linear Mobile aesthetics and Japanese philosophy (Ma, Shibui)
 */

// Noto Sans JP - Primary font for Japanese text
const notoSansJPFont = createFont({
  family: 'NotoSansJP',
  size: {
    1: 11,   // Label
    2: 12,
    3: 13,
    4: 14,
    5: 16,   // Body
    6: 18,
    7: 20,
    8: 22,
    9: 32,   // Hero
    10: 42,
    11: 52,
    12: 62,
    true: 16,
  },
  lineHeight: {
    1: 17,
    2: 22,
    3: 25,
    4: 29,
    5: 31,
    6: 35,
    7: 39,
    8: 43,
    9: 48,   // Hero
    10: 72,
    11: 86,
    12: 102,
  },
  weight: {
    3: '300',  // Thin/Light for Hero
    4: '400',
    5: '500',
    7: '700',
  },
  letterSpacing: {
    1: 2,      // Label (uppercase tracking)
    4: 0,
    5: -0.5,
    7: -1,
  },
  face: {
    300: { normal: 'NotoSansJP_400Regular' }, // Fallback (no 300 weight available)
    400: { normal: 'NotoSansJP_400Regular' },
    500: { normal: 'NotoSansJP_500Medium' },
    700: { normal: 'NotoSansJP_700Bold' },
  },
})

// Custom tokens for Liquid Sumi
const liquidSumiTokens = createTokens({
  ...configBase.tokens,
  color: {
    ...configBase.tokens.color,
    // Backgrounds
    background: '#0F1014',
    backgroundDeep: '#050507',

    // Surfaces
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
    accent: '#5E6AD2',
    accentHover: '#6E7AD8',

    // Semantic
    success: '#10B981',
    warning: '#F59E0B',
    error: '#EF4444',

    // Sheen
    sheen: 'rgba(255, 255, 255, 0.03)',
  },
})

export const config = createTamagui({
  ...configBase,
  tokens: liquidSumiTokens,
  fonts: {
    ...configBase.fonts,
    body: notoSansJPFont,
    heading: notoSansJPFont, // Use Noto Sans JP for headings too
  },
})

export default config

export type Conf = typeof config

declare module 'tamagui' {
  interface TamaguiCustomConfig extends Conf {}
}
