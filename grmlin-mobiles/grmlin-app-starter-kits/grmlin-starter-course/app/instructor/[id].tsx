import { Share } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { ShareIcon } from 'lucide-react-native';
import * as React from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { Panel } from '@/components/app/bits';
import { CourseRow } from '@/components/learn/course-row';
import { PersonAvatar } from '@/components/learn/person-avatar';
import { Stars } from '@/components/learn/rating';
import { Icon } from '@/components/ui/icon';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Text } from '@/components/ui/text';
import { COURSES, INSTRUCTORS, reviewsFor } from '@/lib/learn/data';

export default function InstructorScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const t = INSTRUCTORS.find((x) => x.id === id);
  const [tab, setTab] = React.useState('about');
  if (!t) return null;
  const courses = COURSES.filter((c) => c.instructorId === t.id);
  const reviews = courses[0] ? reviewsFor(courses[0]) : [];

  return (
    <ScrollView className="flex-1 bg-background" contentContainerClassName="gap-section px-screen pb-section pt-item">
      <Stack.Screen
        options={{
          title: '',
          headerRight: () => (
            <Pressable onPress={() => Share.share({ message: `Learn with ${t.name} on Grmlin Learn.` })} hitSlop={10} accessibilityRole="button" accessibilityLabel="Share">
              <Icon as={ShareIcon} size={22} className="text-foreground" />
            </Pressable>
          ),
        }}
      />
      <View className="items-center gap-item">
        <PersonAvatar name={t.name} size="xl" />
        <View className="items-center gap-line">
          <Text variant="title">{t.name}</Text>
          <Text variant="callout" className="text-muted-foreground">
            {t.role} · {t.location}
          </Text>
        </View>
      </View>
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="about" className="flex-1">
            <Text>About</Text>
          </TabsTrigger>
          <TabsTrigger value="courses" className="flex-1">
            <Text>Courses ({courses.length})</Text>
          </TabsTrigger>
          <TabsTrigger value="reviews" className="flex-1">
            <Text>Reviews</Text>
          </TabsTrigger>
        </TabsList>
      </Tabs>
      {tab === 'about' ? (
        <View className="gap-section">
          <Text>{t.bio}</Text>
          <View className="gap-group">
            <Text variant="subheading">Teaches</Text>
            <View className="flex-row flex-wrap gap-group">
              {t.specialties.map((s) => (
                <View key={s} className="rounded-full bg-muted px-3 py-1.5">
                  <Text variant="callout">{s}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>
      ) : tab === 'courses' ? (
        <Panel>
          {courses.map((c, i) => (
            <CourseRow key={c.id} c={c} first={i === 0} />
          ))}
        </Panel>
      ) : (
        <View className="gap-section">
          {reviews.map((r) => (
            <View key={r.name} className="gap-group">
              <View className="flex-row items-center gap-group">
                <PersonAvatar name={r.name} size="sm" />
                <Text className="flex-1 font-medium">{r.name}</Text>
              </View>
              <Stars value={r.rating} />
              <Text className="text-muted-foreground">{r.text}</Text>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}
