import { useColorScheme as useNativewindColorScheme } from 'nativewind';

import { THEME } from '@/lib/theme';

/** Light or dark, following the phone's setting unless the person picks one. */
function useColorScheme() {
  const { colorScheme, setColorScheme } = useNativewindColorScheme();
  const scheme = colorScheme ?? 'light';

  return {
    colorScheme: scheme,
    isDarkColorScheme: scheme === 'dark',
    setColorScheme,
    colors: THEME[scheme],
  };
}

export { useColorScheme };
