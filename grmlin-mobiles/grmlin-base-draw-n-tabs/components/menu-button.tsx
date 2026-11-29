import { DrawerActions, useNavigation } from 'expo-router/react-navigation';
import { MenuIcon } from 'lucide-react-native';
import { Pressable } from 'react-native';

import { Icon } from '@/components/ui/icon';

// Opens the side menu (theme-base.md 5.5). On each tab's first screen only:
// pushed screens show Back there instead.
export function MenuButton() {
  const navigation = useNavigation();
  return (
    <Pressable
      onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
      hitSlop={10}
      accessibilityRole="button"
      accessibilityLabel="Open menu"
      className="px-1">
      <Icon as={MenuIcon} size={24} className="text-foreground" />
    </Pressable>
  );
}
