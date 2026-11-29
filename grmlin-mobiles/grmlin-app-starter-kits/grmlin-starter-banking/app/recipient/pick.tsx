import { router, Stack, useLocalSearchParams } from 'expo-router';
import { ChevronRightIcon, UserPlusIcon } from 'lucide-react-native';
import { Pressable, ScrollView, View } from 'react-native';

import { PersonAvatar } from '@/components/bank/bank-icon';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { useBank } from '@/lib/bank/store';
import { cn } from '@/lib/utils';

// Who to send to (or ask): opened by Send / Request on Home.
export default function PickRecipient() {
  const { mode = 'send' } = useLocalSearchParams<{ mode?: 'send' | 'request' }>();
  const { recipients } = useBank();
  const sorted = [...recipients].sort((a, b) => Number(b.recent) - Number(a.recent) || a.name.localeCompare(b.name));

  return (
    <ScrollView className="flex-1 bg-background" contentContainerClassName="gap-group px-screen pb-section pt-item">
      <Stack.Screen options={{ title: mode === 'send' ? 'Send to' : 'Request from' }} />
      <Pressable
        onPress={() => {
          router.dismiss();
          router.push('/recipient/add');
        }}
        accessibilityRole="button"
        className="min-h-16 flex-row items-center gap-item active:opacity-70">
        <View className="size-12 items-center justify-center rounded-full bg-primary">
          <Icon as={UserPlusIcon} size={20} className="text-primary-foreground" />
        </View>
        <Text className="font-medium">Someone new</Text>
      </Pressable>
      {sorted.map((r) => (
        <Pressable
          key={r.id}
          onPress={() => {
            router.dismiss();
            router.push({ pathname: '/send', params: { recipient: r.id, mode } });
          }}
          accessibilityRole="button"
          className="min-h-16 flex-row items-center gap-item active:opacity-70">
          <PersonAvatar name={r.name} />
          <View className={cn('min-w-0 flex-1 flex-row items-center gap-group self-stretch border-t border-hairline border-border py-3')}>
            <View className="min-w-0 flex-1 gap-line">
              <Text numberOfLines={1} className="font-medium">
                {r.name}
              </Text>
              <Text variant="callout" numberOfLines={1} className="text-muted-foreground">
                {r.bank} · ending {r.accountNumber.slice(-4)}
              </Text>
            </View>
            <Icon as={ChevronRightIcon} size={18} className="text-muted-foreground" />
          </View>
        </Pressable>
      ))}
    </ScrollView>
  );
}
