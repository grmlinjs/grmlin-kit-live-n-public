import { Tabs } from 'expo-router';
import { HeartIcon, LuggageIcon, MessageCircleIcon, SearchIcon, UserRoundIcon, type LucideIcon } from 'lucide-react-native';

import { unread, useStays } from '@/lib/stays/store';
import { FONTS } from '@/lib/theme';
import { useColorScheme } from '@/lib/useColorScheme';

// Five tabs, Profile last (theme-base.md 5.1). No side menu.
export default function TabsLayout() {
  const { colors } = useColorScheme();
  const s = useStays();
  const n = unread(s);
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
      <Tabs.Screen name="index" options={{ title: 'Explore', tabBarIcon: icon(SearchIcon) }} />
      <Tabs.Screen name="wishlists" options={{ title: 'Wishlists', tabBarIcon: icon(HeartIcon) }} />
      <Tabs.Screen name="trips" options={{ title: 'Trips', tabBarIcon: icon(LuggageIcon) }} />
      <Tabs.Screen
        name="inbox"
        options={{ title: 'Inbox', tabBarIcon: icon(MessageCircleIcon), tabBarBadge: n || undefined, tabBarBadgeStyle: { backgroundColor: colors.primary, color: colors.primaryForeground } }}
      />
      <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarIcon: icon(UserRoundIcon) }} />
    </Tabs>
  );
}
