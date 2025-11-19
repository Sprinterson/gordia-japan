// Learn more https://docs.expo.io/guides/customizing-metro
const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname, {
  // [Web-only]: Enables CSS support in Metro.
  isCSSEnabled: true,
});

// Tamagui configuration would go here if using @tamagui/metro-plugin
// For now, keeping it standard for SDK 52 which has good defaults

module.exports = config;

