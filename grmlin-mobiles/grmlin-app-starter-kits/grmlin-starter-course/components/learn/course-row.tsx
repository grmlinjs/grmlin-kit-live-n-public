import { Link } from 'expo-router';
import { ChevronRightIcon, XIcon } from 'lucide-react-native';
import { Pressable, View } from 'react-native';

import { CourseArt } from '@/components/learn/course-art';
import { Rating } from '@/components/learn/rating';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { courseSeconds, duration, instructorOf, type Course } from '@/lib/learn/data';
import { cn } from '@/lib/utils';

/** A course in a list: artwork, title, teacher, length and rating. */
export function CourseRow({ c, first, onRemove }: { c: Course; first?: boolean; onRemove?: () => void }) {
  return (
    <Link href={`/course/${c.id}`} asChild>
      <Pressable accessibilityRole="button" className="flex-row items-center gap-item active:opacity-70">
        <CourseArt category={c.category} seed={c.id} className="size-16 rounded-2xl" iconSize={22} />
        <View className={cn('min-w-0 flex-1 flex-row items-center gap-group self-stretch py-3', !first && 'border-t border-hairline border-border')}>
          <View className="min-w-0 flex-1 gap-line">
            <Text numberOfLines={1} className="font-medium">
              {c.title}
            </Text>
            <Text variant="callout" numberOfLines={1} className="text-muted-foreground">
              {instructorOf(c).name} · {duration(courseSeconds(c))}
            </Text>
            <Rating value={c.rating} count={c.reviewCount} />
          </View>
          {onRemove ? (
            <Pressable onPress={onRemove} hitSlop={10} accessibilityRole="button" accessibilityLabel={`Remove ${c.title} from this list`} className="size-9 items-center justify-center rounded-full bg-muted active:opacity-70">
              <Icon as={XIcon} size={16} className="text-muted-foreground" />
            </Pressable>
          ) : (
            <Icon as={ChevronRightIcon} size={18} className="text-muted-foreground" />
          )}
        </View>
      </Pressable>
    </Link>
  );
}
