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
import { loadBank, useBank } from '@/lib/bank/store';
import { FONTS, NAV_THEME } from '@/lib/theme';
import { useColorScheme } from '@/lib/useColorScheme';

export {
  // Catch any errors thrown by the Layout component.
  ErrorBoundary,
} from 'expo-router';

SplashScreen.preventAutoHideAsync();

// How a sheet opens (theme-base.md 5.6): the phone's own bottom sheet, sized to
// what's in it, with the grab handle. Swipe down to close.
const SHEET = {
  presentation: 'formSheet',
  sheetAllowedDetents: 'fitToContents',
  sheetGrabberVisible: true,
  sheetCornerRadius: 20,
  headerShown: false,
} as const;

export default function RootLayout() {
  const { colorScheme, isDarkColorScheme, colors } = useColorScheme();
  const { signedIn } = useBank();
  const [fontsLoaded, fontError] = useFonts({
    FunnelSans_400Regular,
    FunnelSans_500Medium,
    FunnelSans_600SemiBold,
    FunnelDisplay_600SemiBold,
  });

  // Appearance and the bank data saved on this phone, before the first screen.
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    Promise.all([loadAppearance(), loadBank()]).finally(() => setLoaded(true));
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
                headerLargeTitleStyle: { fontFamily: FONTS.display, color: colors.foreground },
                headerStyle: { backgroundColor: colors.background },
                headerShadowVisible: false,
                headerTintColor: colors.brandText,
                headerBackButtonDisplayMode: 'minimal',
                contentStyle: { backgroundColor: colors.background },
              }}>
              {/* Signed in: the tabs and everything opened from them. */}
              <Stack.Protected guard={signedIn}>
                <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'Home' }} />
                <Stack.Screen name="transactions" options={{ title: 'Transactions' }} />
                <Stack.Screen name="transaction/[id]" options={{ title: 'Transaction' }} />
                <Stack.Screen name="card/add" options={{ title: 'Add a card', presentation: 'modal' }} />
                <Stack.Screen name="card/controls" options={{ title: 'Card controls' }} />
                <Stack.Screen name="card/pin" options={SHEET} />
                <Stack.Screen name="card/details" options={SHEET} />
                <Stack.Screen name="card/unblock" options={SHEET} />
                <Stack.Screen name="limits" options={{ title: 'Limits' }} />
                <Stack.Screen name="limit-change" options={SHEET} />
                <Stack.Screen name="recipient/[id]" options={{ title: '' }} />
                <Stack.Screen name="recipient/add" options={{ title: 'Add a recipient', presentation: 'modal' }} />
                <Stack.Screen name="recipient/pick" options={{ title: 'Who to?', presentation: 'modal' }} />
                <Stack.Screen name="send" options={{ presentation: 'fullScreenModal', headerShown: false, gestureEnabled: false }} />
                <Stack.Screen name="payments/direct-debits" options={{ title: 'Direct debits' }} />
                <Stack.Screen name="payments/recurring" options={{ title: 'Recurring payments' }} />
                <Stack.Screen name="payments/scheduled" options={{ title: 'Scheduled transfers' }} />
                <Stack.Screen name="payments/requests" options={{ title: 'Payment requests' }} />
                <Stack.Screen name="payments/link" options={{ title: 'Get paid by link' }} />
                <Stack.Screen name="notifications/index" options={{ title: 'Notifications' }} />
                <Stack.Screen name="notifications/settings" options={{ title: 'Notifications' }} />
                <Stack.Screen name="statements" options={{ title: 'Statements' }} />
                <Stack.Screen name="help" options={{ title: 'Help' }} />
                <Stack.Screen name="language" options={{ title: 'Language' }} />
                <Stack.Screen name="account-switch" options={SHEET} />
                <Stack.Screen name="profile/edit" options={{ title: 'Edit profile' }} />
                <Stack.Screen name="profile/account" options={{ title: 'Account and security' }} />
                <Stack.Screen name="profile/password" options={{ title: 'Change password' }} />
                <Stack.Screen name="profile/settings" options={{ title: 'App settings' }} />
              </Stack.Protected>

              {/* Signed out: only these. */}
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
