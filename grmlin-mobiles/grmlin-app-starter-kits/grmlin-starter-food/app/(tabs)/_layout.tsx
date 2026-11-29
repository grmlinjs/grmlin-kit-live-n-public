import { Tabs } from 'expo-router';
import { HomeIcon, ReceiptTextIcon, SearchIcon, TicketPercentIcon, UserRoundIcon, type LucideIcon } from 'lucide-react-native';

import { progressAt } from '@/lib/eats/logic';
import { useEats } from '@/lib/eats/store';
import { useNow } from '@/lib/eats/use-now';
import { FONTS } from '@/lib/theme';
import { useColorScheme } from '@/lib/useColorScheme';

// Five tabs, Account last (theme-base.md 5.1). No side menu.
export default function TabsLayout() {
  const { colors } = useColorScheme();
  const { orders } = useEats();
  // A count on Orders while one is on its way.
  const now = useNow(5000);
  const live = orders.filter((o) => progressAt(o.placedAt, now).status !== 'delivered').length;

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
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: icon(HomeIcon) }} />
      <Tabs.Screen name="search" options={{ title: 'Search', tabBarIcon: icon(SearchIcon) }} />
      <Tabs.Screen name="deals" options={{ title: 'Deals', tabBarIcon: icon(TicketPercentIcon) }} />
      <Tabs.Screen
        name="orders"
        options={{ title: 'Orders', tabBarIcon: icon(ReceiptTextIcon), tabBarBadge: live || undefined, tabBarBadgeStyle: { backgroundColor: colors.primary, color: colors.primaryForeground } }}
      />
      <Tabs.Screen name="account" options={{ title: 'Account', tabBarIcon: icon(UserRoundIcon) }} />
    </Tabs>
  );
}
