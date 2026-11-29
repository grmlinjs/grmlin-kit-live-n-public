import { useActionSheet } from '@expo/react-native-action-sheet';
import { ChevronDownIcon } from 'lucide-react-native';
import { Pressable } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { MODELS, modelName } from '@/lib/chat/models';
import { currentChat, setModel, useChats } from '@/lib/chat/store';
import { useColorScheme } from '@/lib/useColorScheme';

// The header's title: which model answers. Tap to change it for this chat.
export function ModelPicker() {
  const state = useChats();
  const { showActionSheetWithOptions } = useActionSheet();
  const { colors, isDarkColorScheme } = useColorScheme();
  const model = currentChat(state)?.model ?? state.defaultModel;

  function pick() {
    const options = [...MODELS.map((m) => (m.id === model ? `${m.name} ✓` : m.name)), 'Cancel'];
    showActionSheetWithOptions(
      {
        title: 'Model',
        message: MODELS.map((m) => `${m.name}: ${m.detail}`).join('\n'),
        options,
        cancelButtonIndex: options.length - 1,
        tintColor: colors.foreground,
        containerStyle: { backgroundColor: colors.card },
        titleTextStyle: { color: colors.foreground },
        messageTextStyle: { color: colors.mutedForeground },
        userInterfaceStyle: isDarkColorScheme ? 'dark' : 'light',
      },
      (i) => {
        const m = MODELS[i ?? -1];
        if (m) setModel(m.id);
      }
    );
  }

  return (
    <Pressable
      onPress={pick}
      disabled={!!state.streamingId}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={`Model: ${modelName(model)}. Change`}
      className="flex-row items-center gap-1 rounded-full px-3 py-1.5 active:bg-muted">
      <Text variant="subheading">{modelName(model)}</Text>
      <Icon as={ChevronDownIcon} size={18} className="text-muted-foreground" />
    </Pressable>
  );
}
