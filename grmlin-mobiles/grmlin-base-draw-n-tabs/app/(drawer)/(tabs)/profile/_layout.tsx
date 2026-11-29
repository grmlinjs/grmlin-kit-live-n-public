import { Stack } from 'expo-router';

import { MenuButton } from '@/components/menu-button';
import { FONTS } from '@/lib/theme';
import { useColorScheme } from '@/lib/useColorScheme';

// The Profile tab's own stack: screens opened from it keep the tab bar
// (theme-base.md 5.4). Native headers; a large title on the tab's first screen (5.3).
export default function ProfileLayout() {
  const { colors } = useColorScheme();
  return (
    <Stack
      screenOptions={{
        headerTitleStyle: { fontFamily: FONTS.semibold, fontSize: 18, color: colors.foreground },
        headerLargeTitleStyle: { fontFamily: FONTS.display, color: colors.foreground },
        headerStyle: { backgroundColor: colors.background },
        headerShadowVisible: false,
        headerTintColor: colors.brandText,
        contentStyle: { backgroundColor: colors.background },
      }}>
      <Stack.Screen
        name="index"
        options={{ title: 'Profile', headerLargeTitle: true, headerLeft: () => <MenuButton /> }}
      />
      <Stack.Screen name="edit" options={{ title: 'Edit profile' }} />
      <Stack.Screen name="account" options={{ title: 'Account' }} />
      <Stack.Screen name="settings" options={{ title: 'Settings' }} />
      <Stack.Screen name="password" options={{ title: 'Change password' }} />
    </Stack>
  );
}
