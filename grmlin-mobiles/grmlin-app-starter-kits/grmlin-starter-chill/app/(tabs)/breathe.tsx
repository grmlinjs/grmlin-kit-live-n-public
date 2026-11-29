import { Link } from 'expo-router';
import { HeartIcon, MoonIcon, SquareIcon, WavesIcon, type LucideIcon } from 'lucide-react-native';
import { Pressable, ScrollView, View } from 'react-native';

import { TabHeader } from '@/components/app/bits';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { BREATH_PATTERNS } from '@/lib/zen/data';

const ICONS: Record<string, LucideIcon> = { calm: WavesIcon, box: SquareIcon, '478': MoonIcon, coherent: HeartIcon };

export default function Breathe() {
  return (
    <View className="flex-1 bg-background">
      <TabHeader title="Breathe" />
      <ScrollView contentContainerClassName="gap-item px-screen pb-section pt-item">
        <Text className="pb-group text-muted-foreground">
          Pick a pattern and follow the tide: in as it rises, out as it falls. A few minutes is enough.
        </Text>
        {BREATH_PATTERNS.map((p) => (
          <Link key={p.id} href={`/breathing/${p.id}`} asChild>
            <Pressable accessibilityRole="button" className="flex-row items-center gap-item rounded-card border border-hairline border-border bg-card p-item active:bg-muted">
              <View className="size-12 items-center justify-center rounded-2xl bg-primary/15">
                <Icon as={ICONS[p.id]!} size={22} className="text-brand-text" />
              </View>
              <View className="min-w-0 flex-1 gap-line">
                <Text className="font-medium">{p.title}</Text>
                <Text variant="callout" className="text-muted-foreground">
                  {p.description}
                </Text>
              </View>
              <View className="items-end gap-line">
                <Text variant="caption" className="text-muted-foreground" style={{ fontVariant: ['tabular-nums'] }}>
                  {p.rhythm}
                </Text>
                <Text variant="caption" className="text-muted-foreground">
                  {p.minutes} min
                </Text>
              </View>
            </Pressable>
          </Link>
        ))}
      </ScrollView>
    </View>
  );
}
