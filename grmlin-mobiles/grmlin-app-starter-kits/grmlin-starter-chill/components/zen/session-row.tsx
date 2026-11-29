import { Link } from 'expo-router';
import { ChevronRightIcon, HeartIcon } from 'lucide-react-native';
import { Pressable, View } from 'react-native';

import { SessionArt } from '@/components/zen/session-art';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { minutesOf, type Session } from '@/lib/zen/data';
import { toggleFavorite } from '@/lib/zen/store';
import { useColorScheme } from '@/lib/useColorScheme';
import { cn } from '@/lib/utils';

/** A session in a list: artwork, title, who and how long. */
export function SessionRow({ s, first, unheart }: { s: Session; first?: boolean; unheart?: boolean }) {
  const { colors } = useColorScheme();
  return (
    <Link href={`/session/${s.id}`} asChild>
      <Pressable accessibilityRole="button" className="flex-row items-center gap-item active:opacity-70">
        <SessionArt category={s.category} seed={s.id} className="size-14 rounded-2xl" iconSize={20} />
        <View className={cn('min-w-0 flex-1 flex-row items-center gap-group self-stretch py-3', !first && 'border-t border-hairline border-border')}>
          <View className="min-w-0 flex-1 gap-line">
            <View className="flex-row items-center gap-group">
              <Text numberOfLines={1} className="min-w-0 shrink font-medium">
                {s.title}
              </Text>
              {s.isNew ? (
                <View className="rounded-full bg-primary/15 px-2 py-0.5">
                  <Text variant="micro" className="text-brand-text">
                    NEW
                  </Text>
                </View>
              ) : null}
            </View>
            <Text variant="callout" numberOfLines={1} className="text-muted-foreground">
              {s.narrator} · {minutesOf(s)} min
            </Text>
          </View>
          {unheart ? (
            <Pressable onPress={() => toggleFavorite(s.id)} hitSlop={10} accessibilityRole="button" accessibilityLabel={`Remove ${s.title} from favourites`}>
              <Icon as={HeartIcon} size={20} className="text-brand-text" fill={colors.brandText} />
            </Pressable>
          ) : (
            <Icon as={ChevronRightIcon} size={18} className="text-muted-foreground" />
          )}
        </View>
      </Pressable>
    </Link>
  );
}
