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

import { loadAppearance } from '@/lib/appearance';
import { loadEats } from '@/lib/eats/store';
import { FONTS, NAV_THEME } from '@/lib/theme';
import { useColorScheme } from '@/lib/useColorScheme';

export {
  // Catch any errors thrown by the Layout component.
  ErrorBoundary,
} from 'expo-router';

// Keep the splash screen up until Grmlin's fonts and the saved appearance are
// in, so nothing flashes in the wrong font or colour first.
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
  const [fontsLoaded, fontError] = useFonts({
    FunnelSans_400Regular,
    FunnelSans_500Medium,
    FunnelSans_600SemiBold,
    FunnelDisplay_600SemiBold,
  });

  // Light, Dark or System as they left it, the basket and past orders.
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    Promise.all([loadAppearance(), loadEats()]).finally(() => setLoaded(true));
  }, []);

  const ready = (fontsLoaded || !!fontError) && loaded;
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
              {/* Five tabs: Home, Search, Deals, Orders, Account (theme-base.md 5.1). */}
              <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'Home' }} />

              {/* Browsing and ordering. */}
              <Stack.Screen name="restaurant/[id]" options={{ headerShown: false }} />
              <Stack.Screen name="dish/[id]" options={{ headerShown: false, presentation: 'modal' }} />
              <Stack.Screen name="basket" options={{ title: 'Basket' }} />
              <Stack.Screen name="checkout" options={{ title: 'Checkout' }} />
              <Stack.Screen name="order/[id]" options={{ title: 'Your order', gestureEnabled: true }} />

              {/* Quick choices: bottom sheets. */}
              <Stack.Screen name="addresses" options={SHEET} />
              <Stack.Screen name="vouchers" options={SHEET} />
              <Stack.Screen name="rate/[id]" options={SHEET} />
              <Stack.Screen name="address-new" options={{ title: 'New address', presentation: 'modal' }} />

              {/* Account pages. */}
              <Stack.Screen name="favourites" options={{ title: 'Favourites' }} />
              <Stack.Screen name="payments" options={{ title: 'Payment methods' }} />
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
