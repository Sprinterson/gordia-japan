import React from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';
import {
  Canvas,
  Rect,
  Shader,
  Skia,
  useClock,
  vec,
} from '@shopify/react-native-skia';
import { useDerivedValue } from 'react-native-reanimated';

const { width, height } = Dimensions.get('window');

// SkSL shader for React Native Skia
const shaderSource = Skia.RuntimeEffect.Make(`
uniform vec2 u_resolution;
uniform float u_time;
uniform vec3 u_accentColor;

vec4 main(vec2 fragCoord) {
    vec2 uv = (fragCoord * 2.0 - u_resolution) / min(u_resolution.x, u_resolution.y);

    // Vitesse équilibrée pour l'effet Zen (respiration naturelle)
    float t = u_time * 0.3;
    vec2 p = uv;

    // Boucle courte (3 itérations) pour des ondes larges et douces
    for(float i = 1.0; i < 3.0; i++){
        p.x += 0.35 / i * sin(i * 3.0 * p.y + t);
        p.y += 0.35 / i * cos(i * 3.0 * p.x + t);
    }

    // Calcul de l'intensité de l'eau
    float wave = sin(p.x + p.y);

    // On lisse le tout pour éviter les zones trop nettes
    wave = wave * 0.5 + 0.5;

    // --- PALETTE DARK MODE avec accent subtil ---
    vec3 colorDeep = vec3(0.01, 0.02, 0.05);      // Abysses
    vec3 colorBase = vec3(0.08, 0.12, 0.18);      // Reflet sombre de base
    
    // Mix avec la couleur d'accent (40% pour visibilité maximale)
    vec3 colorSurface = mix(colorBase, u_accentColor, 0.40);

    vec3 finalColor = mix(colorDeep, colorSurface, wave);

    // Vignette légère
    finalColor *= 1.0 - length(uv) * 0.3;

    // Petit fix technique : ajout de bruit imperceptible pour éviter
    // l'effet de bandes (banding) sur les écrans OLED de haute qualité
    float dither = fract(sin(dot(fragCoord, vec2(12.9898,78.233))) * 43758.5453);
    finalColor += dither * 0.01;

    return vec4(finalColor, 1.0);
}
`)!;

interface ZenLiquidBackgroundProps {
  children?: React.ReactNode;
  accentColor?: string;
}

function hexToRgb(hex: string): [number, number, number] {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) {
    return [0.08, 0.12, 0.18];
  }
  
  // Parse RGB (0-255) et assombrir de 10% pour le fond animé
  const r = Math.round(parseInt(result[1], 16) * 0.9);
  const g = Math.round(parseInt(result[2], 16) * 0.9);
  const b = Math.round(parseInt(result[3], 16) * 0.9);
  
  // Normaliser (0-1) pour shader
  return [r / 255, g / 255, b / 255];
}

export const ZenLiquidBackground = ({
  children,
  accentColor = '#0F1014',
}: ZenLiquidBackgroundProps) => {
  const clock = useClock();
  const accentRgb = hexToRgb(accentColor);

  const uniforms = useDerivedValue(() => {
    return {
      u_time: clock.value / 1000,
      u_resolution: vec(width, height),
      u_accentColor: [accentRgb[0], accentRgb[1], accentRgb[2]],
    };
  }, [clock, accentRgb[0], accentRgb[1], accentRgb[2]]);

  if (!shaderSource) {
    return (
      <View style={[StyleSheet.absoluteFill, { backgroundColor: '#010205' }]}>
        {children}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={StyleSheet.absoluteFill} pointerEvents='none'>
        <Canvas style={styles.canvas}>
          <Rect x={0} y={0} width={width} height={height}>
            <Shader source={shaderSource} uniforms={uniforms} />
          </Rect>
        </Canvas>
      </View>
      <View style={styles.content}>{children}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  canvas: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
});
