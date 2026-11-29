import { Tabs } from 'expo-router';
import { BookmarkIcon, CompassIcon, PlayIcon, SearchIcon, UserRoundIcon, type LucideIcon } from 'lucide-react-native';

import { FONTS } from '@/lib/theme';
import { useColorScheme } from '@/lib/useColorScheme';

// Native tabs only (theme-base.md 5.4): Discover first, you last.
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
      <Tabs.Screen name="index" options={{ title: 'Discover', tabBarIcon: icon(CompassIcon) }} />
      <Tabs.Screen name="learning" options={{ title: 'My courses', tabBarIcon: icon(PlayIcon) }} />
      <Tabs.Screen name="search" options={{ title: 'Search', tabBarIcon: icon(SearchIcon) }} />
      <Tabs.Screen name="saved" options={{ title: 'Saved', tabBarIcon: icon(BookmarkIcon) }} />
      <Tabs.Screen name="me" options={{ title: 'Profile', tabBarIcon: icon(UserRoundIcon) }} />
    </Tabs>
  );
}
