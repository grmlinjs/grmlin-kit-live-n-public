import { Tabs } from 'expo-router';

import { MenuButton } from '@/components/menu-button';
import { TabBarIcon } from '@/components/TabBarIcon';
import { FONTS } from '@/lib/theme';
import { useColorScheme } from '@/lib/useColorScheme';

export default function TabLayout() {
  const { colors } = useColorScheme();

  return (
    <Tabs
      screenOptions={{
        // Section 5.4: selected is green, the rest muted (colour, not opacity).
        tabBarActiveTintColor: colors.brandText,
        tabBarInactiveTintColor: colors.mutedForeground,
        tabBarLabelStyle: { fontFamily: FONTS.medium, fontSize: 12 },
        tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.border },
        headerTitleStyle: { fontFamily: FONTS.semibold, fontSize: 18 },
        headerStyle: { backgroundColor: colors.background },
        headerShadowVisible: false,
        // The side menu opens from each tab's first screen (5.5).
        headerLeft: () => <MenuButton />,
        headerLeftContainerStyle: { paddingLeft: 16 },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => <TabBarIcon name="home" color={color} />,
        }}
      />
      <Tabs.Screen
        name="two"
        options={{
          title: 'Kit',
          tabBarIcon: ({ color }) => <TabBarIcon name="th-large" color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          // Its own stack draws the headers (profile/_layout.tsx).
          headerShown: false,
          tabBarIcon: ({ color }) => <TabBarIcon name="user-circle" color={color} />,
        }}
      />
    </Tabs>
  );
}
