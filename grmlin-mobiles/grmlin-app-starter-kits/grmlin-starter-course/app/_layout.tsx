import '../global.css';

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

import { loadAppearance } from '@/lib/appearance';
import { loadLearn, useLearn } from '@/lib/learn/store';
import { FONTS, NAV_THEME } from '@/lib/theme';
import { useColorScheme } from '@/lib/useColorScheme';

export {
  // Catch any errors thrown by the Layout component.
  ErrorBoundary,
} from 'expo-router';

SplashScreen.preventAutoHideAsync();

// The phone's own bottom sheet, sized to what's in it (theme-base.md 5.6).
const SHEET = {
  presentation: 'formSheet',
  sheetAllowedDetents: 'fitToContents',
  sheetGrabberVisible: true,
  sheetCornerRadius: 20,
  headerShown: false,
} as const;

export default function RootLayout() {
  const { colorScheme, isDarkColorScheme, colors } = useColorScheme();
  const { signedIn, onboarded } = useLearn();
  const [fontsLoaded, fontError] = useFonts({
    FunnelSans_400Regular,
    FunnelSans_500Medium,
    FunnelSans_600SemiBold,
    FunnelDisplay_600SemiBold,
  });
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    Promise.all([loadAppearance(), loadLearn()]).finally(() => setLoaded(true));
  }, []);
  const ready = (fontsLoaded || !!fontError) && loaded;
  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);
  if (!ready) return null;

  return (
    <>
      <StatusBar key={`status-${isDarkColorScheme}`} style={isDarkColorScheme ? 'light' : 'dark'} />
      <GestureHandlerRootView style={{ flex: 1 }}>
        <ActionSheetProvider>
          <NavThemeProvider value={NAV_THEME[colorScheme]}>
            <Stack
              screenOptions={{
                animation: 'ios_from_right', // for Android
                headerTitleStyle: { fontFamily: FONTS.semibold, fontSize: 18, color: colors.foreground },
                headerStyle: { backgroundColor: colors.background },
                headerShadowVisible: false,
                headerTintColor: colors.brandText,
                headerBackButtonDisplayMode: 'minimal',
                contentStyle: { backgroundColor: colors.background },
              }}>
              <Stack.Protected guard={signedIn && onboarded}>
                <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'Discover' }} />
                <Stack.Screen name="course/[id]" options={{ headerShown: false }} />
                <Stack.Screen name="learn/[id]" options={{ title: '' }} />
                <Stack.Screen name="lesson" options={{ presentation: 'fullScreenModal', headerShown: false, animation: 'slide_from_bottom' }} />
                <Stack.Screen name="exercise" options={{ title: 'Exercise' }} />
                <Stack.Screen name="instructor/[id]" options={{ title: '' }} />
                <Stack.Screen name="courses" options={{ title: 'All courses' }} />
                <Stack.Screen name="list/[id]" options={{ title: '' }} />
                <Stack.Screen name="list-new" options={SHEET} />
                <Stack.Screen name="save" options={SHEET} />
                <Stack.Screen name="notifications" options={{ title: 'Notifications' }} />
                <Stack.Screen name="notification-settings" options={{ title: 'Notifications' }} />
                <Stack.Screen name="analytics" options={{ title: 'Progress and stats' }} />
                <Stack.Screen name="language" options={{ title: 'Language' }} />
                <Stack.Screen name="help" options={{ title: 'Help' }} />
                <Stack.Screen name="profile/edit" options={{ title: 'Edit profile' }} />
                <Stack.Screen name="profile/account" options={{ title: 'Account and security' }} />
                <Stack.Screen name="profile/password" options={{ title: 'Change password' }} />
                <Stack.Screen name="profile/settings" options={{ title: 'App settings' }} />
              </Stack.Protected>

              <Stack.Protected guard={signedIn && !onboarded}>
                <Stack.Screen name="onboarding" options={{ headerShown: false, animation: 'fade' }} />
              </Stack.Protected>

              <Stack.Protected guard={!signedIn}>
                <Stack.Screen name="welcome" options={{ headerShown: false, animation: 'fade' }} />
                <Stack.Screen name="sign-in" options={{ title: 'Sign in' }} />
                <Stack.Screen name="sign-up" options={{ title: 'Create account' }} />
                <Stack.Screen name="forgot-password" options={{ title: 'Reset password' }} />
              </Stack.Protected>
            </Stack>
            <PortalHost />
          </NavThemeProvider>
        </ActionSheetProvider>
      </GestureHandlerRootView>
    </>
  );
}
