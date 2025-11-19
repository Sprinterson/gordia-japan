module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      // Required for Tamagui
      [
        'transform-inline-environment-variables',
        {
          include: ['TAMAGUI_TARGET', 'process.env.TAMAGUI_TARGET'],
        },
      ],
      // NOTE: We don't include the tamagui plugin here by default for Expo
      // It's better handled via metro-config in recent versions or added strictly if needed for optimization
      
      // Required for Reanimated
      'react-native-reanimated/plugin',
    ],
  };
};

