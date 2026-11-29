import { Drawer } from 'expo-router/drawer';
import { useWindowDimensions } from 'react-native';

import { ChatDrawerContent } from '@/components/chat/chat-drawer-content';
import { ModelPicker } from '@/components/chat/model-picker';
import { NewChatButton } from '@/components/chat/new-chat-button';
import { MenuButton } from '@/components/menu-button';
import { useColorScheme } from '@/lib/useColorScheme';

// The chat inside a side menu of past chats (theme-base.md 5.2, 5.5).
export default function DrawerLayout() {
  const { width } = useWindowDimensions();
  const { colors } = useColorScheme();

  return (
    <Drawer
      drawerContent={(props) => <ChatDrawerContent {...props} />}
      screenOptions={{
        drawerType: 'slide',
        drawerStyle: { width: Math.min(width * 0.85, 360) },
        overlayColor: 'rgba(0, 0, 0, 0.4)',
        headerStyle: { backgroundColor: colors.background },
        headerShadowVisible: false,
        headerTitleAlign: 'center',
        headerTitle: () => <ModelPicker />,
        headerLeft: () => <MenuButton />,
        headerLeftContainerStyle: { paddingLeft: 16 },
        headerRight: () => <NewChatButton />,
        headerRightContainerStyle: { paddingRight: 16 },
      }}>
      <Drawer.Screen name="index" />
    </Drawer>
  );
}
