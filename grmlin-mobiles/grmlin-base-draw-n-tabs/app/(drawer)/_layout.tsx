import { useSegments } from 'expo-router';
import { Drawer } from 'expo-router/drawer';
import { useWindowDimensions } from 'react-native';

import { DrawerContent } from '@/components/drawer-content';

// The side menu around the tabs (theme-base.md 5.5): 85% wide, at most 360,
// the screen behind dims; tapping it closes the menu. Each tab draws its own
// header, with the menu button on its first screen.
export default function DrawerLayout() {
  const { width } = useWindowDimensions();
  const segments = useSegments() as string[];
  // On a tab's first screen a swipe from the left edge opens the menu. On a
  // pushed screen (Edit profile…) that swipe goes back instead.
  const onTabRoot = segments.length <= 3;

  return (
    <Drawer
      drawerContent={(props) => <DrawerContent {...props} />}
      screenOptions={{
        headerShown: false,
        drawerType: 'slide',
        drawerStyle: { width: Math.min(width * 0.85, 360) },
        overlayColor: 'rgba(0, 0, 0, 0.4)',
        swipeEnabled: onTabRoot,
      }}>
      <Drawer.Screen name="(tabs)" />
    </Drawer>
  );
}
