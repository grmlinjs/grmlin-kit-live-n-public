import { Link } from 'expo-router';
import { Pressable } from 'react-native';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Text } from '@/components/ui/text';
import { initials, useProfile } from '@/lib/sample/profile';

// The way into Profile in a stack app: the person's avatar at the top right
// of the main screen (theme-base.md 5.2). 32 to see, 44 to tap.
export function ProfileButton() {
  const profile = useProfile();
  return (
    <Link href="/profile" asChild>
      <Pressable hitSlop={6} accessibilityRole="button" accessibilityLabel="Profile">
        <Avatar alt={profile.name} className="size-8">
          {profile.photo ? <AvatarImage source={{ uri: profile.photo }} /> : null}
          <AvatarFallback>
            <Text variant="micro" className="text-muted-foreground">
              {initials(profile.name)}
            </Text>
          </AvatarFallback>
        </Avatar>
      </Pressable>
    </Link>
  );
}
