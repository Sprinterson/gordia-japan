import { YStack, Text } from 'tamagui';

export default function AuthScreen() {
  return (
    <YStack flex={1} justifyContent="center" alignItems="center" padding="$md">
      <Text fontSize="$lg">Authentication</Text>
      <Text fontSize="$sm" color="$color10" marginTop="$sm">
        Auth screen placeholder
      </Text>
    </YStack>
  );
}


