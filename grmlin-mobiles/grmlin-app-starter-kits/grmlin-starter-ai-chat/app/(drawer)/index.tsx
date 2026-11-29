import { ArrowDownIcon } from 'lucide-react-native';
import * as React from 'react';
import { Pressable, ScrollView, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useHeaderHeight } from 'expo-router/react-navigation';

import { ChatComposer } from '@/components/chat/chat-composer';
import { ChatEmpty } from '@/components/chat/chat-empty';
import { ChatMessage } from '@/components/chat/chat-message';
import { Icon } from '@/components/ui/icon';
import { currentChat, useChats } from '@/lib/chat/store';

// The chat: messages, newest at the bottom, the composer on top of the keyboard.
export default function ChatScreen() {
  const state = useChats();
  const chat = currentChat(state);
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const scroll = React.useRef<React.ComponentRef<typeof ScrollView>>(null);
  const atBottom = React.useRef(true);
  const [showJump, setShowJump] = React.useState(false);

  const messages = chat?.messages ?? [];
  const lastReplyId = [...messages].reverse().find((m) => m.role === 'assistant')?.id;

  // A new chat (or a different one) starts at its latest message.
  React.useEffect(() => {
    atBottom.current = true;
    setShowJump(false);
    requestAnimationFrame(() => scroll.current?.scrollToEnd({ animated: false }));
  }, [chat?.id]);

  function onScroll(e: NativeSyntheticEvent<NativeScrollEvent>) {
    const { contentOffset, contentSize, layoutMeasurement } = e.nativeEvent;
    const near = contentSize.height - contentOffset.y - layoutMeasurement.height < 80;
    atBottom.current = near;
    setShowJump(!near);
  }

  return (
    <KeyboardAvoidingView behavior="padding" keyboardVerticalOffset={headerHeight} className="flex-1 bg-background">
      {messages.length === 0 ? (
        <ChatEmpty />
      ) : (
        <View className="flex-1">
          <ScrollView
            ref={scroll}
            onScroll={onScroll}
            scrollEventThrottle={64}
            keyboardDismissMode="interactive"
            keyboardShouldPersistTaps="handled"
            // While a reply types out, follow it, unless the person scrolled up to read.
            onContentSizeChange={() => atBottom.current && scroll.current?.scrollToEnd({ animated: true })}
            contentContainerClassName="gap-section px-screen py-item">
            {messages.map((m) => (
              <ChatMessage
                key={m.id}
                message={m}
                streaming={state.streamingId === m.id}
                isLastReply={m.id === lastReplyId}
              />
            ))}
          </ScrollView>
          {showJump ? (
            <Pressable
              onPress={() => scroll.current?.scrollToEnd({ animated: true })}
              accessibilityRole="button"
              accessibilityLabel="Jump to the latest message"
              className="absolute bottom-3 size-10 items-center justify-center self-center rounded-full border border-hairline border-border bg-card active:bg-muted">
              <Icon as={ArrowDownIcon} size={18} className="text-foreground" />
            </Pressable>
          ) : null}
        </View>
      )}
      <View className="px-3 pt-group" style={{ paddingBottom: Math.max(insets.bottom, 8) }}>
        <ChatComposer streaming={!!state.streamingId} />
      </View>
    </KeyboardAvoidingView>
  );
}
