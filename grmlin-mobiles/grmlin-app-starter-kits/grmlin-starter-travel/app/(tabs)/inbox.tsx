import { Link } from 'expo-router';
import { MessageCircleIcon } from 'lucide-react-native';
import { Image, Pressable, ScrollView, View } from 'react-native';

import { TabHeader } from '@/components/app/bits';
import { HostFace } from '@/components/stays/cards';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { IMG } from '@/lib/stays/images';
import { stay } from '@/lib/stays/sample';
import { useStays } from '@/lib/stays/store';
import { cn } from '@/lib/utils';

const when = (iso: string) => {
  const d = new Date(iso);
  const today = new Date();
  return d.toDateString() === today.toDateString() ? d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
};

export default function Inbox() {
  const { threads } = useStays();
  const list = threads.filter((t) => t.messages.length).sort((a, b) => b.messages.at(-1)!.at.localeCompare(a.messages.at(-1)!.at));

  return (
    <View className="flex-1 bg-background">
      <TabHeader title="Inbox" />
      <ScrollView contentContainerClassName="px-screen pb-section">
        {list.length ? (
          list.map((t, i) => {
            const s = stay(t.stayId)!;
            const last = t.messages.at(-1)!;
            const isNew = t.messages.some((m) => m.from === 'host' && m.at > t.readAt);
            return (
              <Link key={t.id} href={{ pathname: '/chat/[id]', params: { id: t.id } }} asChild>
                <Pressable className={cn('flex-row items-center gap-item py-item active:opacity-70', i > 0 && 'border-t border-hairline border-border')} accessibilityRole="button">
                  <View>
                    <Image source={IMG[s.images[0]]} className="size-14 rounded-field bg-muted" />
                    <View className="absolute -bottom-1 -right-1 rounded-full border-2 border-background">
                      <HostFace name={s.host.name} size={26} />
                    </View>
                  </View>
                  <View className="min-w-0 flex-1 gap-line">
                    <View className="flex-row items-center justify-between gap-group">
                      <Text numberOfLines={1} className={cn('min-w-0 flex-1', isNew ? 'font-semibold' : 'font-medium')}>
                        {s.host.name} · {s.place.split(',')[0]}
                      </Text>
                      <Text variant="caption" className="text-muted-foreground">
                        {when(last.at)}
                      </Text>
                    </View>
                    <View className="flex-row items-center gap-group">
                      <Text variant="callout" numberOfLines={1} className={cn('min-w-0 flex-1', isNew ? 'text-foreground' : 'text-muted-foreground')}>
                        {last.from === 'me' ? 'You: ' : ''}
                        {last.text}
                      </Text>
                      {isNew ? <View className="size-2.5 rounded-full bg-primary" /> : null}
                    </View>
                  </View>
                </Pressable>
              </Link>
            );
          })
        ) : (
          <View className="items-center gap-group py-section">
            <Icon as={MessageCircleIcon} size={32} className="text-muted-foreground" />
            <Text className="font-medium">No messages yet</Text>
            <Text variant="callout" className="text-center text-muted-foreground">
              Message a host from their listing.
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
