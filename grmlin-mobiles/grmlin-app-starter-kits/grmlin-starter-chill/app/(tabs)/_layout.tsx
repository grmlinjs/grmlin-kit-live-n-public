import { Tabs } from 'expo-router';
import { HomeIcon, SearchIcon, UserRoundIcon, WindIcon, type LucideIcon } from 'lucide-react-native';

import { FONTS } from '@/lib/theme';
import { useColorScheme } from '@/lib/useColorScheme';

// Native tabs only (theme-base.md 5.4): Today first, you last.
export default function TabLayout() {
  const { colors } = useColorScheme();
  const icon = (I: LucideIcon) =>
    function TabIcon({ color }: { color: unknown }) {
      return <I color={color as string} size={24} strokeWidth={2} />;
    };
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.brandText,
        tabBarInactiveTintColor: colors.mutedForeground,
        tabBarLabelStyle: { fontFamily: FONTS.medium, fontSize: 12 },
        tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.border },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Today', tabBarIcon: icon(HomeIcon) }} />
      <Tabs.Screen name="explore" options={{ title: 'Explore', tabBarIcon: icon(SearchIcon) }} />
      <Tabs.Screen name="breathe" options={{ title: 'Breathe', tabBarIcon: icon(WindIcon) }} />
      <Tabs.Screen name="me" options={{ title: 'Profile', tabBarIcon: icon(UserRoundIcon) }} />
    </Tabs>
  );
}
