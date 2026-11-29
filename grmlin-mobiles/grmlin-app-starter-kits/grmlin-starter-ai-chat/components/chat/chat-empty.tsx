import { Image, Pressable, ScrollView, View } from 'react-native';

import { Text } from '@/components/ui/text';
import { send } from '@/lib/chat/store';
import { SUGGESTIONS } from '@/lib/chat/suggestions';
import { useProfile } from '@/lib/sample/profile';

// A new chat: a greeting and a few ideas to start with (tap one to send it).
export function ChatEmpty() {
  const profile = useProfile();
  const first = profile.name.split(' ')[0];

  return (
    <View className="flex-1 justify-end gap-section pb-item">
      <View className="items-center gap-item px-screen">
        <Image
          source={require('@/assets/brand/logo-mark.png')}
          className="size-16"
          accessibilityIgnoresInvertColors
        />
        <View className="items-center gap-line">
          <Text variant="title" className="text-center">
            Hi {first}
          </Text>
          <Text className="text-center text-muted-foreground">What can I help with?</Text>
        </View>
      </View>
      {/* grow-0: a sideways row only takes its cards' height, not the screen's. */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        className="grow-0"
        contentContainerClassName="items-start gap-group px-screen">
        {SUGGESTIONS.map((s) => (
          <Pressable
            key={s.title}
            onPress={() => send(s.prompt)}
            accessibilityRole="button"
            // A set 3:4 card (144 × 192); long text ends in "…" instead of growing it.
            className="h-48 w-36 justify-between overflow-hidden rounded-card border border-hairline border-border bg-card p-item active:bg-muted">
            <Text className="font-medium" numberOfLines={2}>
              {s.title}
            </Text>
            <Text variant="callout" numberOfLines={3} className="text-muted-foreground">
              {s.detail}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}
