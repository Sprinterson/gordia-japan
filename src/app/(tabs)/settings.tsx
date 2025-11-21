/**
 * Settings - API Connection
 */

import React, { useState, useEffect } from 'react';
import {
  ScrollView,
  TextInput,
  ActivityIndicator,
  Pressable,
} from 'react-native';
import { YStack, XStack, Text } from 'tamagui';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Check, AlertCircle } from '@tamagui/lucide-icons';
import { ZenLiquidBackground } from '@/shared/components/ui/ZenLiquidBackground';
import { LiquidCard } from '@/shared/components/ui';
import { colors } from '@/theme/colors';
import * as storage from '@/services/auth/storage';
import * as wanikani from '@/services/api/wanikani';
import {
  saveAIApiKey,
  clearGrammarCache,
} from '@/services/grammar/explanationService';
import * as SecureStore from 'expo-secure-store';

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
  const [aiApiKey, setAiApiKey] = useState('');

  // Connection states
  const [wanikaniStatus, setWanikaniStatus] = useState<ConnectionStatus>({
    state: 'idle',
  });
  const [aiStatus, setAiStatus] = useState<ConnectionStatus>({ state: 'idle' });

  // Load existing keys on mount
  useEffect(() => {
    const loadKeys = async () => {
      const [wkKey, aiKey] = await Promise.all([
        storage.getApiKey('wanikani'),
        SecureStore.getItemAsync('gordia_ai_api_key'),
      ]);

      if (wkKey) {
        setWanikaniKey(wkKey);
        // Validate existing key
        testWanikaniKey(wkKey);
      }

      if (aiKey) {
        setAiApiKey(aiKey);
        setAiStatus({ state: 'success', message: 'Key saved' });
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

  const saveAiKey = async (key: string) => {
    if (!key.trim()) {
      setAiStatus({ state: 'idle' });
      return;
    }

    setAiStatus({ state: 'loading' });

    try {
      // Test the key with a simple API call
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': key.trim(),
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: 'claude-3-haiku-20240307',
          max_tokens: 10,
          messages: [{ role: 'user', content: 'Hi' }],
        }),
      });

      if (!response.ok) {
        throw new Error('Invalid key');
      }

      // Save the key
      await saveAIApiKey(key.trim());
      // Clear cache to use new key for fresh explanations
      await clearGrammarCache();
      setAiStatus({ state: 'success', message: 'Key validated' });
    } catch {
      setAiStatus({ state: 'error', message: 'Invalid API key' });
    }
  };

  const handleConnect = () => {
    testWanikaniKey(wanikaniKey);
    saveAiKey(aiApiKey);
  };

  const renderStatus = (status: ConnectionStatus, service: string) => {
    switch (status.state) {
      case 'loading':
        return (
          <XStack alignItems='center' gap={8}>
            <ActivityIndicator size='small' color={colors.accent} />
            <Text fontSize='$3' color='$textSecondary'>
              Connecting...
            </Text>
          </XStack>
        );
      case 'success':
        if (service === 'AI') {
          return (
            <XStack alignItems='center' gap={8}>
              <Check size={16} color={colors.success} />
              <Text fontSize='$3' color={colors.success}>
                {status.message || 'Connected'}
              </Text>
            </XStack>
          );
        }
        return (
          <XStack alignItems='center' gap={8}>
            <Check size={16} color={colors.success} />
            <Text fontSize='$3' color={colors.success}>
              {status.username} (Level {status.level})
            </Text>
          </XStack>
        );
      case 'error':
        return (
          <XStack alignItems='center' gap={8}>
            <AlertCircle size={16} color={colors.error} />
            <Text fontSize='$3' color={colors.error}>
              {status.message}
            </Text>
          </XStack>
        );
      default:
        return null;
    }
  };

  return (
    <ZenLiquidBackground accentColor={colors.home}>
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
          fontSize='$1'
          letterSpacing={2}
          color='$textSecondary'
          textTransform='uppercase'
        >
          SETTINGS
        </Text>

        {/* API Connections */}
        <LiquidCard padding={20}>
          <YStack gap={20}>
            <Text
              fontSize='$1'
              letterSpacing={2}
              color='$textSecondary'
              textTransform='uppercase'
            >
              API CONNECTIONS
            </Text>

            {/* WaniKani */}
            <YStack gap={8}>
              <Text fontSize='$4' color='$textPrimary' fontWeight='$5'>
                WaniKani
              </Text>
              <TextInput
                value={wanikaniKey}
                onChangeText={setWanikaniKey}
                placeholder='Enter your API key'
                placeholderTextColor={colors.textMuted}
                secureTextEntry
                autoCapitalize='none'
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

            {/* AI Grammar (Claude) */}
            <YStack gap={8}>
              <Text fontSize='$4' color='$textPrimary' fontWeight='$5'>
                AI Grammar
              </Text>
              <Text fontSize='$2' color='$textSecondary'>
                Claude API key for grammar explanations
              </Text>
              <TextInput
                value={aiApiKey}
                onChangeText={setAiApiKey}
                placeholder='Enter Claude API key'
                placeholderTextColor={colors.textMuted}
                secureTextEntry
                autoCapitalize='none'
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
              {renderStatus(aiStatus, 'AI')}
            </YStack>

            {/* Connect Button */}
            <Pressable
              onPress={handleConnect}
              style={{
                backgroundColor: '#FFFFFF',
                paddingHorizontal: 40,
                paddingVertical: 16,
                borderRadius: 100,
                alignItems: 'center',
                marginTop: 8,
                maxWidth: 400,
                alignSelf: 'center',
                width: '100%',
              }}
            >
              <Text fontSize={16} fontWeight='600' color='#000000'>
                Connect
              </Text>
            </Pressable>
          </YStack>
        </LiquidCard>

        {/* Info */}
        <LiquidCard padding={20}>
          <YStack gap={12}>
            <Text
              fontSize='$1'
              letterSpacing={2}
              color='$textSecondary'
              textTransform='uppercase'
            >
              HOW TO GET YOUR API KEYS
            </Text>
            <Text fontSize='$3' color='$textSecondary' lineHeight={20}>
              WaniKani: Go to wanikani.com → Settings → API Tokens → Generate a
              new token with all permissions.
            </Text>
          </YStack>
        </LiquidCard>
      </ScrollView>
    </ZenLiquidBackground>
  );
}
