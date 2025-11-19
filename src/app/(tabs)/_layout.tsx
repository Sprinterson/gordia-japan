import { Tabs } from 'expo-router'
import { Circle, Home } from '@tamagui/lucide-icons'

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ color }) => <Home color={color} />,
        }}
      />
    </Tabs>
  )
}

