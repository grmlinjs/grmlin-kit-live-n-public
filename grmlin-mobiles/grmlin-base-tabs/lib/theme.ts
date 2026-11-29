import { DarkTheme, DefaultTheme, type Theme } from 'expo-router/react-navigation';

// Grmlin's mobile theme as plain values, for what CSS classes can't reach:
// React Navigation (headers, tab bar), an icon's `color` prop, the status bar.
// The same values as global.css (theme.test.ts checks). theme-base.md, section 6.
export const THEME = {
  light: {
    background: 'hsl(0 0% 98%)',
    foreground: 'hsl(240 5.9% 10%)',
    card: 'hsl(0 0% 100%)',
    cardForeground: 'hsl(240 5.9% 10%)',
    popover: 'hsl(0 0% 100%)',
    popoverForeground: 'hsl(240 5.9% 10%)',
    primary: 'hsl(143.9 100% 39.4%)',
    primaryForeground: 'hsl(240 5.9% 10%)',
    secondary: 'hsl(240 4.8% 95.9%)',
    secondaryForeground: 'hsl(240 5.9% 10%)',
    muted: 'hsl(240 4.8% 95.9%)',
    mutedForeground: 'hsl(240 3.8% 46.1%)',
    accent: 'hsl(240 4.8% 95.9%)',
    accentForeground: 'hsl(240 5.9% 10%)',
    destructive: 'hsl(346.8 77.2% 49.8%)',
    destructiveForeground: 'hsl(0 0% 100%)',
    brandText: 'hsl(143.3 100% 23.7%)',
    success: 'hsl(161.8 100% 23.9%)',
    warning: 'hsl(24.7 100% 36.7%)',
    info: 'hsl(202.5 100% 32.9%)',
    border: 'hsl(240 5.9% 90%)',
    input: 'hsl(240 5.9% 90%)',
    ring: 'hsl(143.9 100% 39.4%)',
  },
  dark: {
    background: 'hsl(240 5.9% 10%)',
    foreground: 'hsl(240 4.8% 95.9%)',
    card: 'hsl(240 3.1% 12.5%)',
    cardForeground: 'hsl(240 4.8% 95.9%)',
    popover: 'hsl(240 3.7% 15.9%)',
    popoverForeground: 'hsl(240 4.8% 95.9%)',
    primary: 'hsl(143.9 100% 39.4%)',
    primaryForeground: 'hsl(240 5.9% 10%)',
    secondary: 'hsl(240 3.7% 15.9%)',
    secondaryForeground: 'hsl(240 4.8% 95.9%)',
    muted: 'hsl(240 3.7% 15.9%)',
    mutedForeground: 'hsl(240 5% 64.9%)',
    accent: 'hsl(240 3.7% 15.9%)',
    accentForeground: 'hsl(240 4.8% 95.9%)',
    destructive: 'hsl(349.6 100% 69.4%)',
    destructiveForeground: 'hsl(240 5.9% 10%)',
    brandText: 'hsl(143.9 100% 39.4%)',
    success: 'hsl(161.3 100% 41.6%)',
    warning: 'hsl(43.3 96.4% 56.3%)',
    info: 'hsl(195.8 100% 50%)',
    border: 'hsl(240 1.9% 20.8%)',
    input: 'hsl(240 1.6% 24.3%)',
    ring: 'hsl(143.9 100% 39.4%)',
  },
} as const;

// Fonts (theme-base.md, section 2.4): Funnel Sans for text; Funnel Display for titles.
export const FONTS = {
  regular: 'FunnelSans_400Regular',
  medium: 'FunnelSans_500Medium',
  semibold: 'FunnelSans_600SemiBold',
  display: 'FunnelDisplay_600SemiBold',
} as const;

const navFonts: Theme['fonts'] = {
  regular: { fontFamily: FONTS.regular, fontWeight: '400' },
  medium: { fontFamily: FONTS.medium, fontWeight: '500' },
  bold: { fontFamily: FONTS.semibold, fontWeight: '600' },
  heavy: { fontFamily: FONTS.semibold, fontWeight: '600' },
};

export const NAV_THEME: Record<'light' | 'dark', Theme> = {
  light: {
    ...DefaultTheme,
    colors: {
      background: THEME.light.background,
      border: THEME.light.border,
      card: THEME.light.card,
      notification: THEME.light.destructive,
      primary: THEME.light.primary,
      text: THEME.light.foreground,
    },
    fonts: navFonts,
  },
  dark: {
    ...DarkTheme,
    colors: {
      background: THEME.dark.background,
      border: THEME.dark.border,
      card: THEME.dark.card,
      notification: THEME.dark.destructive,
      primary: THEME.dark.primary,
      text: THEME.dark.foreground,
    },
    fonts: navFonts,
  },
};
