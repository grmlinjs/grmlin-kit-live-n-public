import * as Haptics from 'expo-haptics';
import { SquarePenIcon } from 'lucide-react-native';
import { Pressable } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { newChat, useChats } from '@/lib/chat/store';

export function NewChatButton() {
  const { currentId } = useChats();
  return (
    <Pressable
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        newChat();
      }}
      disabled={!currentId}
      hitSlop={10}
      accessibilityRole="button"
      accessibilityLabel="New chat"
      className={currentId ? 'px-1' : 'px-1 opacity-30'}>
      <Icon as={SquarePenIcon} size={22} className="text-foreground" />
    </Pressable>
  );
}
