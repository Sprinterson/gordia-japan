/**
 * Settings - API Connection
 */

import React, { useState, useEffect } from 'react';
import { ScrollView, TextInput, ActivityIndicator } from 'react-native';
import { YStack, XStack, Text } from 'tamagui';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Check, AlertCircle } from '@tamagui/lucide-icons';
import { LiquidBackground } from '@/shared/components/ui/LiquidBackground';
import { LiquidCard } from '@/shared/components/ui';
import { colors } from '@/theme/colors';
import * as storage from '@/services/auth/storage';
import * as wanikani from '@/services/api/wanikani';
import * as bunpro from '@/services/api/bunpro';

type ConnectionState = 'idle' | 'loading' | 'success' | 'error';

interface ConnectionStatus {
  state: ConnectionState;
  message?: string;
  username?: string;
  level?: number | string;
}

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();

  // Input values
  const [wanikaniKey, setWanikaniKey] = useState('');
  const [bunproKey, setBunproKey] = useState('');

  // Connection states
  const [wanikaniStatus, setWanikaniStatus] = useState<ConnectionStatus>({ state: 'idle' });
  const [bunproStatus, setBunproStatus] = useState<ConnectionStatus>({ state: 'idle' });

  // Load existing keys on mount
  useEffect(() => {
    const loadKeys = async () => {
      const [wkKey, bpKey] = await Promise.all([
        storage.getApiKey('wanikani'),
        storage.getApiKey('bunpro'),
      ]);

      if (wkKey) {
        setWanikaniKey(wkKey);
        // Validate existing key
        testWanikaniKey(wkKey);
      }

      if (bpKey) {
        setBunproKey(bpKey);
        // Validate existing key
        testBunproKey(bpKey);
      }
    };

    loadKeys();
  }, []);

  const testWanikaniKey = async (key: string) => {
    if (!key.trim()) {
      setWanikaniStatus({ state: 'idle' });
      return;
    }

    setWanikaniStatus({ state: 'loading' });

    try {
      const user = await wanikani.fetchUser(key.trim());
      await storage.saveApiKey('wanikani', key.trim());
      setWanikaniStatus({
        state: 'success',
        username: user.username,
        level: user.level,
      });
    } catch (error) {
      if (error instanceof wanikani.InvalidApiKeyError) {
        setWanikaniStatus({ state: 'error', message: 'Invalid API key' });
      } else if (error instanceof wanikani.NetworkError) {
        setWanikaniStatus({ state: 'error', message: 'Network error' });
      } else {
        setWanikaniStatus({ state: 'error', message: 'Connection failed' });
      }
    }
  };

  const testBunproKey = async (key: string) => {
    if (!key.trim()) {
      setBunproStatus({ state: 'idle' });
      return;
    }

    setBunproStatus({ state: 'loading' });

    try {
      const user = await bunpro.fetchUser(key.trim());
      await storage.saveApiKey('bunpro', key.trim());
      setBunproStatus({
        state: 'success',
        username: user.username,
        level: `${user.grammarPointCount} grammar points`,
      });
    } catch (error) {
      if (error instanceof bunpro.InvalidApiKeyError) {
        setBunproStatus({ state: 'error', message: 'Invalid API key' });
      } else if (error instanceof bunpro.NetworkError) {
        setBunproStatus({ state: 'error', message: 'Network error' });
      } else {
        setBunproStatus({ state: 'error', message: 'Connection failed' });
      }
    }
  };

  const handleConnect = () => {
    testWanikaniKey(wanikaniKey);
    // Bunpro disabled until API is documented
    // testBunproKey(bunproKey);
  };

  const renderStatus = (status: ConnectionStatus, service: string) => {
    switch (status.state) {
      case 'loading':
        return (
          <XStack alignItems="center" gap={8}>
            <ActivityIndicator size="small" color={colors.accent} />
            <Text fontSize="$3" color="$textSecondary">
              Connecting...
            </Text>
          </XStack>
        );
      case 'success':
        return (
          <XStack alignItems="center" gap={8}>
            <Check size={16} color={colors.success} />
            <Text fontSize="$3" color={colors.success}>
              {status.username} (Level {status.level})
            </Text>
          </XStack>
        );
      case 'error':
        return (
          <XStack alignItems="center" gap={8}>
            <AlertCircle size={16} color={colors.error} />
            <Text fontSize="$3" color={colors.error}>
              {status.message}
            </Text>
          </XStack>
        );
      default:
        return null;
    }
  };

  return (
    <LiquidBackground>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 24,
          paddingHorizontal: 24,
          paddingBottom: insets.bottom + 120,
          gap: 24,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Text
          fontSize="$1"
          letterSpacing={2}
          color="$textSecondary"
          textTransform="uppercase"
        >
          SETTINGS
        </Text>

        {/* API Connections */}
        <LiquidCard padding={20}>
          <YStack gap={20}>
            <Text
              fontSize="$1"
              letterSpacing={2}
              color="$textSecondary"
              textTransform="uppercase"
            >
              API CONNECTIONS
            </Text>

            {/* WaniKani */}
            <YStack gap={8}>
              <Text fontSize="$4" color="$textPrimary" fontWeight="$5">
                WaniKani
              </Text>
              <TextInput
                value={wanikaniKey}
                onChangeText={setWanikaniKey}
                placeholder="Enter your API key"
                placeholderTextColor={colors.textMuted}
                secureTextEntry
                autoCapitalize="none"
                autoCorrect={false}
                style={{
                  backgroundColor: colors.surface,
                  borderRadius: 12,
                  padding: 16,
                  color: colors.textPrimary,
                  fontSize: 16,
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
              />
              {renderStatus(wanikaniStatus, 'WaniKani')}
            </YStack>

            {/* Bunpro - Disabled until API is documented */}
            <YStack gap={8} opacity={0.5}>
              <XStack justifyContent="space-between" alignItems="center">
                <Text fontSize="$4" color="$textPrimary" fontWeight="$5">
                  Bunpro
                </Text>
                <Text fontSize="$2" color="$textMuted">
                  Coming soon
                </Text>
              </XStack>
              <TextInput
                value={bunproKey}
                onChangeText={setBunproKey}
                placeholder="API not yet available"
                placeholderTextColor={colors.textMuted}
                secureTextEntry
                autoCapitalize="none"
                autoCorrect={false}
                editable={false}
                style={{
                  backgroundColor: colors.surface,
                  borderRadius: 12,
                  padding: 16,
                  color: colors.textPrimary,
                  fontSize: 16,
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
              />
            </YStack>

            {/* Connect Button */}
            <YStack
              backgroundColor={colors.accent}
              paddingVertical={14}
              paddingHorizontal={24}
              borderRadius={12}
              alignItems="center"
              pressStyle={{ opacity: 0.8 }}
              onPress={handleConnect}
            >
              <Text color="#FFFFFF" fontWeight="$5" fontSize="$4">
                Connect
              </Text>
            </YStack>
          </YStack>
        </LiquidCard>

        {/* Info */}
        <LiquidCard padding={20}>
          <YStack gap={12}>
            <Text
              fontSize="$1"
              letterSpacing={2}
              color="$textSecondary"
              textTransform="uppercase"
            >
              HOW TO GET YOUR API KEYS
            </Text>
            <Text fontSize="$3" color="$textSecondary" lineHeight={20}>
              WaniKani: Go to wanikani.com → Settings → API Tokens → Generate a new token with all permissions.
            </Text>
            <Text fontSize="$3" color="$textSecondary" lineHeight={20}>
              Bunpro: Go to bunpro.jp → Settings → API → Copy your API key.
            </Text>
          </YStack>
        </LiquidCard>
      </ScrollView>
    </LiquidBackground>
  );
}
