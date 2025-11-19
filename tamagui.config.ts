import { config as configBase } from '@tamagui/config/v3'
import { createTamagui, createFont } from 'tamagui'

// Configuration de Noto Sans JP
const notoSansJPFont = createFont({
  family: 'NotoSansJP',
  size: {
    1: 11,
    2: 12,
    3: 13,
    4: 14,
    5: 16,
    6: 18,
    7: 20,
    8: 22,
    9: 30,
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
    9: 54,
    10: 72,
    11: 86,
    12: 102,
  },
  weight: {
    4: '400',
    5: '500',
    7: '700',
  },
  letterSpacing: {
    4: 0,
    5: -0.5,
    7: -1,
  },
  face: {
    400: { normal: 'NotoSansJP_400Regular' },
    500: { normal: 'NotoSansJP_500Medium' },
    700: { normal: 'NotoSansJP_700Bold' },
  },
})

export const config = createTamagui({
  ...configBase,
  fonts: {
    ...configBase.fonts,
    body: notoSansJPFont, // Utiliser pour le texte principal (support JP)
    heading: configBase.fonts.heading, // Garder Inter pour les titres
  },
})

export default config

export type Conf = typeof config

declare module 'tamagui' {
  interface TamaguiCustomConfig extends Conf {}
}
