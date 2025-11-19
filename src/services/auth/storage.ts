/**
 * Secure Storage Service
 *
 * Handles encrypted storage of API keys using expo-secure-store.
 */

import * as SecureStore from 'expo-secure-store';

const KEYS = {
  wanikani: 'gordia_wanikani_api_key',
  bunpro: 'gordia_bunpro_api_key',
} as const;

type ServiceType = keyof typeof KEYS;

/**
 * Save an API key securely
 */
export async function saveApiKey(service: ServiceType, key: string): Promise<void> {
  await SecureStore.setItemAsync(KEYS[service], key);
}

/**
 * Retrieve an API key
 */
export async function getApiKey(service: ServiceType): Promise<string | null> {
  return SecureStore.getItemAsync(KEYS[service]);
}

/**
 * Delete an API key
 */
export async function deleteApiKey(service: ServiceType): Promise<void> {
  await SecureStore.deleteItemAsync(KEYS[service]);
}

/**
 * Check if any API keys are stored
 */
export async function hasApiKeys(): Promise<{ wanikani: boolean; bunpro: boolean }> {
  const [wanikani, bunpro] = await Promise.all([
    getApiKey('wanikani'),
    getApiKey('bunpro'),
  ]);

  return {
    wanikani: wanikani !== null && wanikani.length > 0,
    bunpro: bunpro !== null && bunpro.length > 0,
  };
}

/**
 * Clear all stored API keys
 */
export async function clearAllApiKeys(): Promise<void> {
  await Promise.all([
    deleteApiKey('wanikani'),
    deleteApiKey('bunpro'),
  ]);
}
