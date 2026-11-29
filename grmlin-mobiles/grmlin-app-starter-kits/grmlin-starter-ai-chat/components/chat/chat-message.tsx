import { useActionSheet } from '@expo/react-native-action-sheet';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { Image, Pressable, View } from 'react-native';

import { ChatMarkdown } from '@/components/chat/chat-markdown';
import { TypingDots } from '@/components/chat/typing-dots';
import { Text } from '@/components/ui/text';
import { regenerate, type Message } from '@/lib/chat/store';
import { useColorScheme } from '@/lib/useColorScheme';

// One message. Yours: a bubble on the right. The assistant's: plain text across
// the screen, because answers are long and bubbles make them hard to read.
// Long-press for Copy (and Regenerate on the last reply).
export function ChatMessage({
  message,
  streaming,
  isLastReply,
}: {
  message: Message;
  streaming: boolean;
  isLastReply: boolean;
}) {
  const { showActionSheetWithOptions } = useActionSheet();
  const { colors, isDarkColorScheme } = useColorScheme();
  const mine = message.role === 'user';

  function menu() {
    if (streaming || !message.text) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const options = ['Copy', ...(isLastReply ? ['Regenerate'] : []), 'Cancel'];
    showActionSheetWithOptions(
      {
        options,
        cancelButtonIndex: options.length - 1,
        tintColor: colors.foreground,
        containerStyle: { backgroundColor: colors.card },
        userInterfaceStyle: isDarkColorScheme ? 'dark' : 'light',
      },
      (i) => {
        if (options[i!] === 'Copy') Clipboard.setStringAsync(message.text);
        if (options[i!] === 'Regenerate') regenerate();
      }
    );
  }

  if (mine) {
    return (
      <Pressable onLongPress={menu} className="max-w-[85%] items-end gap-group self-end">
        {message.image ? (
          <Image source={{ uri: message.image }} className="h-48 w-48 rounded-card" />
        ) : null}
        {message.text ? (
          <View className="rounded-[20px] rounded-br-md bg-muted px-item py-3">
            <Text selectable>{message.text}</Text>
          </View>
        ) : null}
      </Pressable>
    );
  }

  return (
    <Pressable onLongPress={menu} className="gap-group">
      {message.text ? (
        <ChatMarkdown>{message.text}</ChatMarkdown>
      ) : streaming ? (
        <TypingDots />
      ) : null}
      {message.stopped ? (
        <Text variant="caption" className="text-muted-foreground">
          Stopped
        </Text>
      ) : null}
      {message.failed ? (
        <Text variant="callout" className="text-destructive">
          Couldn&apos;t get a reply. Check your connection, then long-press to try again.
        </Text>
      ) : null}
    </Pressable>
  );
}
