import { Tabs } from 'expo-router';
import { ArrowDownUpIcon, CreditCardIcon, HomeIcon, UserRoundIcon, UsersIcon, type LucideIcon } from 'lucide-react-native';

import { FONTS } from '@/lib/theme';
import { useColorScheme } from '@/lib/useColorScheme';

// Native tabs only, no side menu (theme-base.md 5.4): Home first, the person last.
export default function TabLayout() {
  const { colors } = useColorScheme();
  const icon = (I: LucideIcon) =>
    function TabIcon({ color }: { color: unknown }) {
      // React Navigation always passes a colour string here.
      return <I color={color as string} size={24} strokeWidth={2} />;
    };

  return (
    <Tabs
      screenOptions={{
        headerShown: false, // each tab draws its own title bar
        tabBarActiveTintColor: colors.brandText,
        tabBarInactiveTintColor: colors.mutedForeground,
        tabBarLabelStyle: { fontFamily: FONTS.medium, fontSize: 12 },
        tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.border },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: icon(HomeIcon) }} />
      <Tabs.Screen name="cards" options={{ title: 'Cards', tabBarIcon: icon(CreditCardIcon) }} />
      <Tabs.Screen name="payments" options={{ title: 'Payments', tabBarIcon: icon(ArrowDownUpIcon) }} />
      <Tabs.Screen name="recipients" options={{ title: 'Recipients', tabBarIcon: icon(UsersIcon) }} />
      <Tabs.Screen name="me" options={{ title: 'Profile', tabBarIcon: icon(UserRoundIcon) }} />
    </Tabs>
  );
}
