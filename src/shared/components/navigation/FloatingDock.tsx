/**
 * FloatingDock - iOS 26 style floating tab bar
 */

import React, { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { BlurView } from 'expo-blur';
import { XStack, YStack } from 'tamagui';
import { Home, BarChart3, BookOpen, Settings } from '@tamagui/lucide-icons';
import Animated, {
  useAnimatedStyle,
  withSpring,
  useSharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, blur, radii } from '@/theme/colors';
import { haptics } from '@/shared/utils/haptics';
import { SyncBadge } from './SyncBadge';
import { SyncStatusModal } from '@/shared/components/modals/SyncStatusModal';

interface FloatingDockProps {
  state: any;
  navigation: any;
}

const tabs = [
  { name: 'home', icon: Home, label: 'Home' },
  { name: 'dashboard', icon: BarChart3, label: 'Stats' },
  { name: 'library', icon: BookOpen, label: 'Library' },
  { name: 'settings', icon: Settings, label: 'Settings' },
];

export const FloatingDock = ({ state, navigation }: FloatingDockProps): JSX.Element => {
  const insets = useSafeAreaInsets();
  const glowPosition = useSharedValue(0);
  const [showSyncModal, setShowSyncModal] = useState(false);

  const currentIndex = state.index;

  // Update glow position when tab changes
  React.useEffect(() => {
    glowPosition.value = withSpring(currentIndex * 60, {
      damping: 15,
      stiffness: 150,
    });
  }, [currentIndex]);

  const glowStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: glowPosition.value }],
  }));

  return (
    <YStack
      position="absolute"
      bottom={insets.bottom + 20}
      left={0}
      right={0}
      alignItems="center"
      pointerEvents="box-none"
    >
      <BlurView
        intensity={blur.card}
        tint="dark"
        style={styles.blurContainer}
      >
        <XStack
          backgroundColor={colors.surface}
          borderWidth={0.5}
          borderColor={colors.border}
          borderRadius={radii.xl}
          paddingVertical={12}
          paddingHorizontal={20}
          gap={20}
          position="relative"
        >
          {/* Animated glow behind active tab */}
          <Animated.View style={[styles.glow, glowStyle]} />

          {tabs.map((tab, index) => {
            const isActive = currentIndex === index;
            const Icon = tab.icon;
            const isHomeTab = tab.name === 'home';

            return (
              <Pressable
                key={tab.name}
                onPress={() => {
                  haptics.medium();
                  navigation.navigate(tab.name);
                }}
                style={styles.tabButton}
              >
                <Icon
                  size={24}
                  color={isActive ? colors.textPrimary : colors.textSecondary}
                />
                {isHomeTab && <SyncBadge onPress={() => setShowSyncModal(true)} />}
              </Pressable>
            );
          })}
        </XStack>
      </BlurView>
      <SyncStatusModal visible={showSyncModal} onClose={() => setShowSyncModal(false)} />
    </YStack>
  );
};

const styles = StyleSheet.create({
  blurContainer: {
    borderRadius: radii.xl,
    overflow: 'hidden',
  },
  glow: {
    position: 'absolute',
    top: 12,
    left: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.home,
    opacity: 0.3,
  },
  tabButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default FloatingDock;
