import { Link, router } from 'expo-router';
import { BookmarkIcon, PlusIcon } from 'lucide-react-native';
import { Pressable, ScrollView, View } from 'react-native';

import { HeaderIcon, TabHeader } from '@/components/app/bits';
import { CourseArt } from '@/components/learn/course-art';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { courseById } from '@/lib/learn/data';
import { useLearn } from '@/lib/learn/store';

export default function Saved() {
  const { lists } = useLearn();
  return (
    <View className="flex-1 bg-background">
      <TabHeader title="Saved" right={<HeaderIcon icon={PlusIcon} label="New list" href="/list-new" />} />
      <ScrollView contentContainerClassName="px-screen pb-section pt-item">
        {lists.length ? (
          <View className="flex-row flex-wrap justify-between gap-y-item">
            {lists.map((l) => {
              const first = l.courseIds.map(courseById).find(Boolean);
              return (
                <Link key={l.id} href={`/list/${l.id}`} asChild>
                  <Pressable accessibilityRole="button" className="h-48 w-[48%] overflow-hidden rounded-[24px] active:opacity-85">
                    {first ? (
                      <CourseArt category={first.category} seed={first.id} className="absolute inset-0" showIcon={false} />
                    ) : (
                      <View className="absolute inset-0 items-center justify-center bg-muted">
                        <Icon as={BookmarkIcon} size={28} className="text-muted-foreground" />
                      </View>
                    )}
                    <View className="flex-1 justify-end bg-black/15 p-item">
                      <Text numberOfLines={2} className={first ? 'font-semibold text-white' : 'font-semibold'}>
                        {l.name}
                      </Text>
                      <Text variant="caption" className={first ? 'text-white/85' : 'text-muted-foreground'}>
                        {l.courseIds.length} course{l.courseIds.length === 1 ? '' : 's'}
                      </Text>
                    </View>
                  </Pressable>
                </Link>
              );
            })}
          </View>
        ) : (
          <View className="items-center gap-item py-section">
            <Icon as={BookmarkIcon} size={32} className="text-muted-foreground" />
            <Text variant="subheading">Nothing saved yet</Text>
            <Text className="text-center text-muted-foreground">Tap the bookmark on any course to keep it in a list.</Text>
            <Button variant="secondary" onPress={() => router.push('/list-new')}>
              <Text>Make a list</Text>
            </Button>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
