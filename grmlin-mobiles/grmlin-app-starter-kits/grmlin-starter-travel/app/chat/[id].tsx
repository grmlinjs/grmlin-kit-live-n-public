import { Stack, useLocalSearchParams } from 'expo-router';
import { SendIcon } from 'lucide-react-native';
import * as React from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { HostFace } from '@/components/stays/cards';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { stay } from '@/lib/stays/sample';
import { markRead, sendMessage, useStays } from '@/lib/stays/store';
import { FONTS } from '@/lib/theme';
import { useColorScheme } from '@/lib/useColorScheme';
import { cn } from '@/lib/utils';

export default function Chat() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { threads } = useStays();
  const { colors } = useColorScheme();
  const insets = useSafeAreaInsets();
  const scroll = React.useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [text, setText] = React.useState('');
  const t = threads.find((x) => x.id === id);
  const s = t ? stay(t.stayId) : undefined;
  const count = t?.messages.length ?? 0;

  // Seen once it's open, and again as replies come in.
  React.useEffect(() => {
    if (id) markRead(id);
  }, [id, count]);

  if (!t || !s) return null;
  const send = () => {
    if (!text.trim()) return;
    sendMessage(t.id, text);
    setText('');
  };

  return (
    <KeyboardAvoidingView className="flex-1 bg-background" behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}>
      <Stack.Screen options={{ title: s.host.name }} />
      <ScrollView ref={scroll} onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: true })} contentContainerClassName="gap-group px-screen py-item">
        <View className="items-center gap-group pb-item">
          <HostFace name={s.host.name} size={56} />
          <Text variant="callout" className="text-center text-muted-foreground">
            {s.host.name} hosts {s.title} in {s.place.split(',')[0]}.{'\n'}Usually replies within an hour.
          </Text>
        </View>
        {t.messages.map((m) => (
          <View key={m.id} className={cn('max-w-[80%] rounded-card px-item py-3', m.from === 'me' ? 'self-end rounded-br-sm bg-primary' : 'self-start rounded-bl-sm bg-muted')}>
            <Text className={m.from === 'me' ? 'text-primary-foreground' : ''}>{m.text}</Text>
            <Text variant="micro" className={cn('pt-line', m.from === 'me' ? 'text-primary-foreground/70' : 'text-muted-foreground')}>
              {new Date(m.at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
            </Text>
          </View>
        ))}
      </ScrollView>
      <View className="flex-row items-end gap-group border-t border-hairline border-border px-item pt-group" style={{ paddingBottom: Math.max(insets.bottom, 8) }}>
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder={`Message ${s.host.name}`}
          placeholderTextColor={colors.mutedForeground}
          multiline
          accessibilityLabel="Message"
          className="max-h-28 min-h-11 flex-1 rounded-field bg-muted px-item py-3 text-foreground"
          style={{ fontFamily: FONTS.regular, fontSize: 16 }}
        />
        <Pressable onPress={send} disabled={!text.trim()} accessibilityRole="button" accessibilityLabel="Send" className={cn('size-11 items-center justify-center rounded-full bg-primary active:opacity-80', !text.trim() && 'opacity-40')}>
          <Icon as={SendIcon} size={18} className="text-primary-foreground" />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}
