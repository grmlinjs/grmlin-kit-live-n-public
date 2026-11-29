import { Tabs } from 'expo-router';
import { HomeIcon, LineChartIcon, ListChecksIcon, UserRoundIcon, UtensilsIcon, type LucideIcon } from 'lucide-react-native';

import { FONTS } from '@/lib/theme';
import { useColorScheme } from '@/lib/useColorScheme';

// Five tabs, Me last (theme-base.md 5.1). No side menu.
export default function TabsLayout() {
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
      <Tabs.Screen name="habits" options={{ title: 'Habits', tabBarIcon: icon(ListChecksIcon) }} />
      <Tabs.Screen name="food" options={{ title: 'Food', tabBarIcon: icon(UtensilsIcon) }} />
      <Tabs.Screen name="progress" options={{ title: 'Progress', tabBarIcon: icon(LineChartIcon) }} />
      <Tabs.Screen name="me" options={{ title: 'Me', tabBarIcon: icon(UserRoundIcon) }} />
    </Tabs>
  );
}
