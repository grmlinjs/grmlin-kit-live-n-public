import { Link, Stack } from 'expo-router';
import { View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Not found' }} />
      <View className="flex-1 items-center justify-center gap-item bg-background px-screen">
        <Text variant="title" className="text-center">
          This page doesn&apos;t exist
        </Text>
        <Text className="text-center text-muted-foreground">
          The link may be old, or the page moved.
        </Text>
        <Link href="/" asChild>
          <Button>
            <Text>Go home</Text>
          </Button>
        </Link>
      </View>
    </>
  );
}
