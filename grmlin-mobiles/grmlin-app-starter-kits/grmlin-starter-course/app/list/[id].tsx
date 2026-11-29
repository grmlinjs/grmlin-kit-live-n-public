import { useActionSheet } from '@expo/react-native-action-sheet';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { BookmarkIcon, EllipsisIcon } from 'lucide-react-native';
import * as React from 'react';
import { Pressable, View } from 'react-native';

import { Panel } from '@/components/app/bits';
import { CourseRow } from '@/components/learn/course-row';
import { Screen } from '@/components/screen';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { courseById } from '@/lib/learn/data';
import { deleteList, toggleInList, useLearn } from '@/lib/learn/store';
import { useColorScheme } from '@/lib/useColorScheme';

export default function ListScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { lists } = useLearn();
  const { colors, isDarkColorScheme } = useColorScheme();
  const { showActionSheetWithOptions } = useActionSheet();
  const [askDelete, setAskDelete] = React.useState(false);
  const list = lists.find((l) => l.id === id);
  if (!list) return null;
  const courses = list.courseIds.map(courseById).filter((c) => !!c);

  return (
    <Screen>
      <Stack.Screen
        options={{
          title: list.name,
          headerRight: () => (
            <Pressable
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="List options"
              onPress={() =>
                showActionSheetWithOptions(
                  { options: ['Rename list', 'Delete list', 'Cancel'], destructiveButtonIndex: 1, cancelButtonIndex: 2, tintColor: colors.foreground, containerStyle: { backgroundColor: colors.card }, userInterfaceStyle: isDarkColorScheme ? 'dark' : 'light' },
                  (i) => {
                    if (i === 0) router.push({ pathname: '/list-new', params: { rename: list.id } });
                    if (i === 1) setAskDelete(true);
                  }
                )
              }>
              <Icon as={EllipsisIcon} size={24} className="text-foreground" />
            </Pressable>
          ),
        }}
      />
      {courses.length ? (
        <Panel>
          {courses.map((c, i) => (
            <CourseRow key={c.id} c={c} first={i === 0} onRemove={() => toggleInList(list.id, c.id)} />
          ))}
        </Panel>
      ) : (
        <View className="items-center gap-item py-section">
          <Icon as={BookmarkIcon} size={32} className="text-muted-foreground" />
          <Text className="text-center text-muted-foreground">This list is empty. Tap the bookmark on a course to add it here.</Text>
        </View>
      )}

      <AlertDialog open={askDelete} onOpenChange={setAskDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete “{list.name}”?</AlertDialogTitle>
            <AlertDialogDescription>The list goes. The courses in it don&apos;t, and any you&apos;re taking stay in My courses.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              <Text>Cancel</Text>
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive"
              onPress={() => {
                router.back();
                deleteList(list.id);
              }}>
              <Text className="text-destructive-foreground">Delete list</Text>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Screen>
  );
}
