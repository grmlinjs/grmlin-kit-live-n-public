import { router, useLocalSearchParams } from 'expo-router';
import { ChevronDownIcon, HeartIcon, PlayIcon, SparklesIcon, UserRoundIcon } from 'lucide-react-native';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SessionArt } from '@/components/zen/session-art';
import { BottomBar } from '@/components/screen';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { categoryOf, minutesOf, sessionById } from '@/lib/zen/data';
import { isFavorite, toggleFavorite, useCalm } from '@/lib/zen/store';
import { useColorScheme } from '@/lib/useColorScheme';

function Round({ icon, label, onPress, fill }: { icon: typeof HeartIcon; label: string; onPress: () => void; fill?: string }) {
  return (
    <Pressable onPress={onPress} hitSlop={6} accessibilityRole="button" accessibilityLabel={label} className="size-11 items-center justify-center rounded-full bg-black/25 active:bg-black/40">
      <Icon as={icon} size={22} className="text-white" fill={fill} />
    </Pressable>
  );
}

export default function SessionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const calm = useCalm();
  const { colors } = useColorScheme();
  const insets = useSafeAreaInsets();
  const s = sessionById(id);
  if (!s)
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <Text className="text-muted-foreground">This session isn&apos;t available.</Text>
      </View>
    );
  const c = categoryOf(s);
  const fav = isFavorite(calm, s.id);

  return (
    <View className="flex-1 bg-background">
      <ScrollView contentContainerClassName="pb-section">
        <SessionArt category={s.category} seed={s.id} className="h-80" iconSize={56} />
        <View className="-mt-6 gap-section rounded-t-[24px] bg-background px-screen pt-section">
          <View className="gap-group">
            <View className="flex-row gap-group">
              {[c.title, `${minutesOf(s)} min`].map((x) => (
                <View key={x} className="rounded-full bg-primary/15 px-3 py-1">
                  <Text variant="caption" className="text-brand-text">
                    {x}
                  </Text>
                </View>
              ))}
            </View>
            <Text variant="title">{s.title}</Text>
            <Text className="text-muted-foreground">{s.subtitle}</Text>
          </View>
          <View className="flex-row items-center gap-item">
            <View className="size-11 items-center justify-center rounded-full bg-muted">
              <Icon as={UserRoundIcon} size={20} className="text-muted-foreground" />
            </View>
            <View>
              <Text variant="caption" className="text-muted-foreground">
                Guided by
              </Text>
              <Text className="font-medium">{s.narrator}</Text>
            </View>
          </View>
          <View className="gap-item border-t border-hairline border-border pt-section">
            <Text variant="subheading">What it helps with</Text>
            {c.gains.map((g) => (
              <View key={g} className="flex-row items-center gap-item">
                <View className="size-9 items-center justify-center rounded-xl bg-primary/15">
                  <Icon as={SparklesIcon} size={18} className="text-brand-text" />
                </View>
                <Text className="flex-1">{g}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      <View className="absolute left-0 right-0 flex-row justify-between px-screen" style={{ top: insets.top > 30 ? 16 : insets.top + 12 }}>
        <Round icon={ChevronDownIcon} label="Close" onPress={() => router.back()} />
        <Round icon={HeartIcon} label={fav ? 'Remove from favourites' : 'Add to favourites'} onPress={() => toggleFavorite(s.id)} fill={fav ? colors.primary : undefined} />
      </View>

      <BottomBar>
        <Button size="lg" onPress={() => router.push({ pathname: '/player', params: { id: s.id } })}>
          <Icon as={PlayIcon} className="text-primary-foreground" fill={colors.primaryForeground} />
          <Text>Begin session</Text>
        </Button>
      </BottomBar>
    </View>
  );
}
