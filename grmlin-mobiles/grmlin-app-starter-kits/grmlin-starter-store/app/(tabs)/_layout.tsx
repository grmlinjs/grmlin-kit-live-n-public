import { Tabs } from 'expo-router';
import { FootprintsIcon, HomeIcon, SearchIcon, ShoppingBagIcon, UserRoundIcon, type LucideIcon } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { bagCount } from '@/lib/shoes/logic';
import { useShoes } from '@/lib/shoes/store';
import { FONTS } from '@/lib/theme';
import { useColorScheme } from '@/lib/useColorScheme';

// Five tabs, Profile last (theme-base.md 5.1), in a floating dark pill that
// sits over the content: the shop's look. Still Expo Router's own tab bar,
// so the screen reader, the back button and tab-tap-to-top all work.
const BAR = '#18181b';

export default function TabsLayout() {
  const { colors, isDarkColorScheme } = useColorScheme();
  const insets = useSafeAreaInsets();
  const { bag } = useShoes();
  const count = bagCount(bag);
  const icon = (I: LucideIcon) =>
    function TabIcon({ color }: { color: unknown }) {
      return <I color={color as string} size={22} strokeWidth={2} />;
    };
  return (
    <Tabs
      safeAreaInsets={{ bottom: 0 }}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: '#a1a1aa',
        tabBarLabelStyle: { fontFamily: FONTS.medium, fontSize: 11 },
        tabBarItemStyle: { paddingVertical: 8 },
        tabBarStyle: {
          position: 'absolute',
          bottom: Math.max(insets.bottom, 12),
          marginHorizontal: 20,
          height: 64,
          borderRadius: 32,
          backgroundColor: BAR,
          borderTopWidth: 0,
          borderWidth: isDarkColorScheme ? 1 : 0,
          borderColor: colors.border,
          shadowColor: '#000',
          shadowOpacity: 0.25,
          shadowRadius: 16,
          shadowOffset: { width: 0, height: 6 },
          elevation: 10,
        },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: icon(HomeIcon) }} />
      <Tabs.Screen name="shop" options={{ title: 'Shop', tabBarIcon: icon(FootprintsIcon) }} />
      <Tabs.Screen name="search" options={{ title: 'Search', tabBarIcon: icon(SearchIcon) }} />
      <Tabs.Screen
        name="bag"
        options={{ title: 'Bag', tabBarIcon: icon(ShoppingBagIcon), tabBarBadge: count || undefined, tabBarBadgeStyle: { backgroundColor: colors.primary, color: colors.primaryForeground, fontSize: 11 } }}
      />
      <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarIcon: icon(UserRoundIcon) }} />
    </Tabs>
  );
}
