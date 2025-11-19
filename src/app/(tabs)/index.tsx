import { YStack, Text, Button } from 'tamagui'

export default function DashboardScreen() {
  return (
    <YStack flex={1} ai="center" jc="center" bg="$background">
      <Text fontSize="$xl" color="$color" mb="$4">
        Gordia Japan
      </Text>
      <Button>Start Learning</Button>
    </YStack>
  )
}

