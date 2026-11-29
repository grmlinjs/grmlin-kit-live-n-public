import '@/global.css';

import { ActionSheetProvider } from '@expo/react-native-action-sheet';
import { FunnelDisplay_600SemiBold } from '@expo-google-fonts/funnel-display';
import {
  FunnelSans_400Regular,
  FunnelSans_500Medium,
  FunnelSans_600SemiBold,
  useFonts,
} from '@expo-google-fonts/funnel-sans';
import { PortalHost } from '@rn-primitives/portal';
import { Stack } from 'expo-router';
import { ThemeProvider as NavThemeProvider } from 'expo-router/react-navigation';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { ProfileButton } from '@/components/profile-button';
import { loadAppearance } from '@/lib/appearance';
import { FONTS, NAV_THEME } from '@/lib/theme';
import { useColorScheme } from '@/lib/useColorScheme';

export {
  // Catch any errors thrown by the Layout component.
  ErrorBoundary,
} from 'expo-router';

// Keep the splash screen up until Grmlin's fonts and the saved appearance are
// in, so nothing flashes in the wrong font or colour first.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const { colorScheme, isDarkColorScheme, colors } = useColorScheme();
  const [fontsLoaded, fontError] = useFonts({
    FunnelSans_400Regular,
    FunnelSans_500Medium,
    FunnelSans_600SemiBold,
    FunnelDisplay_600SemiBold,
  });

  // Light, Dark or System, as the person left it (Settings → Appearance).
  const [appearanceLoaded, setAppearanceLoaded] = useState(false);
  useEffect(() => {
    loadAppearance().finally(() => setAppearanceLoaded(true));
  }, []);

  const ready = (fontsLoaded || !!fontError) && appearanceLoaded;
  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  // A font that fails to load falls back to the system font: the app still opens.
  if (!ready) return null;

  return (
    <>
      <StatusBar
        key={`root-status-bar-${isDarkColorScheme ? 'light' : 'dark'}`}
        style={isDarkColorScheme ? 'light' : 'dark'}
      />
      <GestureHandlerRootView style={{ flex: 1 }}>
        <ActionSheetProvider>
          <NavThemeProvider value={NAV_THEME[colorScheme]}>
            {/* Native headers (theme-base.md 5.3): a large title on the main
                screen; pushed screens use the small one. */}
            <Stack
              screenOptions={{
                animation: 'ios_from_right', // for Android
                headerTitleStyle: { fontFamily: FONTS.semibold, fontSize: 18, color: colors.foreground },
                headerLargeTitleStyle: { fontFamily: FONTS.display, color: colors.foreground },
                headerStyle: { backgroundColor: colors.background },
                headerShadowVisible: false,
                headerTintColor: colors.brandText,
                contentStyle: { backgroundColor: colors.background },
              }}>
              <Stack.Screen
                name="index"
                options={{ title: 'Home', headerLargeTitle: true, headerRight: () => <ProfileButton /> }}
              />
              <Stack.Screen name="kit" options={{ title: 'Kit' }} />
              <Stack.Screen name="profile/index" options={{ title: 'Profile' }} />
              <Stack.Screen name="profile/edit" options={{ title: 'Edit profile' }} />
              <Stack.Screen name="profile/account" options={{ title: 'Account' }} />
              <Stack.Screen name="profile/settings" options={{ title: 'Settings' }} />
              <Stack.Screen name="profile/password" options={{ title: 'Change password' }} />
            </Stack>
            {/* Dialogs, selects and menus from components/ui open here. */}
            <PortalHost />
          </NavThemeProvider>
        </ActionSheetProvider>
      </GestureHandlerRootView>
    </>
  );
}
