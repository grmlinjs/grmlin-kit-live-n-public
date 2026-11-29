import '../global.css';
import 'expo-dev-client';
import { ThemeProvider as NavThemeProvider } from 'expo-router/react-navigation';

import { ActionSheetProvider } from '@expo/react-native-action-sheet';


import {
  FunnelDisplay_600SemiBold,
} from '@expo-google-fonts/funnel-display';
import {
  FunnelSans_400Regular,
  FunnelSans_500Medium,
  FunnelSans_600SemiBold,
  useFonts,
} from '@expo-google-fonts/funnel-sans';
import { PortalHost } from '@rn-primitives/portal';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';


import { useColorScheme } from '@/lib/useColorScheme';
import { loadAppearance } from '@/lib/appearance';
import { NAV_THEME } from '@/lib/theme';

export {
  // Catch any errors thrown by the Layout component.
  ErrorBoundary,
} from 'expo-router';

// Keep the splash screen up until Grmlin's fonts are in, so text never
// flashes in the system font first.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const { colorScheme, isDarkColorScheme } = useColorScheme();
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
      {/* WRAP YOUR APP WITH ANY ADDITIONAL PROVIDERS HERE */}
      {/* <ExampleProvider> */}
       
        
        <ActionSheetProvider>
        
          <NavThemeProvider value={NAV_THEME[colorScheme]}>
            <Stack screenOptions={SCREEN_OPTIONS}>
              <Stack.Screen name="(tabs)" options={TABS_OPTIONS} />
            </Stack>
            {/* Dialogs, selects and menus from components/ui open here. */}
            <PortalHost />
          </NavThemeProvider>
        
        </ActionSheetProvider>
        
              
      {/* </ExampleProvider> */}
    </>
  );
}

const SCREEN_OPTIONS = {
  animation: 'ios_from_right', // for android
} as const;

const TABS_OPTIONS = {
  headerShown: false,
} as const;

