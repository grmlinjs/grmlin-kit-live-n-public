import { BarChart3Icon, BellIcon, BookOpenIcon, ClockIcon, FlameIcon, GlobeIcon, HelpCircleIcon, LogOutIcon, PaletteIcon, ShieldCheckIcon, UserRoundPenIcon } from 'lucide-react-native';
import * as React from 'react';
import { ScrollView, View } from 'react-native';

import { TabHeader } from '@/components/app/bits';
import { ListGroup, ListRow } from '@/components/list';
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
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { LANGUAGES } from '@/lib/learn/data';
import { learningStreak } from '@/lib/learn/progress';
import { signOut, useLearn } from '@/lib/learn/store';
import { initials, useProfile } from '@/lib/sample/profile';

function Stat({ icon, value, label }: { icon: typeof FlameIcon; value: string | number; label: string }) {
  return (
    <View className="flex-1 items-center gap-line rounded-card border border-hairline border-border bg-card py-item">
      <Icon as={icon} size={20} className="text-brand-text" />
      <Text variant="heading" style={{ fontVariant: ['tabular-nums'] }}>
        {value}
      </Text>
      <Text variant="caption" className="text-muted-foreground">
        {label}
      </Text>
    </View>
  );
}

export default function Me() {
  const learn = useLearn();
  const profile = useProfile();
  const [askSignOut, setAskSignOut] = React.useState(false);
  const lessons = Object.values(learn.enrolled).reduce((a, e) => a + e.lessonsDone.length, 0);
  const hours = Math.round(learn.activity.reduce((a, x) => a + x.seconds, 0) / 360) / 10;
  const language = LANGUAGES.find(([c]) => c === learn.language)?.[1] ?? 'English';

  return (
    <View className="flex-1 bg-background">
      <TabHeader title="Profile" />
      <ScrollView contentContainerClassName="gap-section px-screen pb-section pt-item">
        <View className="items-center gap-item">
          <Avatar alt={profile.name} className="size-24">
            {profile.photo ? <AvatarImage source={{ uri: profile.photo }} /> : null}
            <AvatarFallback>
              <Text variant="title" className="text-muted-foreground">
                {initials(profile.name)}
              </Text>
            </AvatarFallback>
          </Avatar>
          <View className="items-center gap-line">
            <Text variant="title">{profile.name}</Text>
            <Text variant="callout" className="text-muted-foreground">
              {learn.username}
            </Text>
          </View>
        </View>

        <View className="flex-row gap-group">
          <Stat icon={FlameIcon} value={learningStreak(learn.activity)} label="Day streak" />
          <Stat icon={BookOpenIcon} value={lessons} label="Lessons" />
          <Stat icon={ClockIcon} value={`${hours}h`} label="Learning" />
        </View>

        <ListGroup title="Your learning">
          <ListRow icon={BarChart3Icon} title="Progress and stats" href="/analytics" />
          <ListRow icon={BellIcon} title="Notifications" value={learn.notes.some((n) => !n.read) ? 'New' : undefined} href="/notifications" />
        </ListGroup>

        <ListGroup title="Settings">
          <ListRow icon={UserRoundPenIcon} title="Profile" detail="Name, email, photo" href="/profile/edit" />
          <ListRow icon={ShieldCheckIcon} title="Account and security" href="/profile/account" />
          <ListRow icon={BellIcon} title="Notification settings" href="/notification-settings" />
          <ListRow icon={GlobeIcon} title="Language" value={language} href="/language" />
          <ListRow icon={PaletteIcon} title="App settings" detail="Appearance, about" href="/profile/settings" />
          <ListRow icon={HelpCircleIcon} title="Help" href="/help" />
        </ListGroup>

        <ListGroup>
          <ListRow icon={LogOutIcon} title="Sign out" destructive onPress={() => setAskSignOut(true)} />
        </ListGroup>
      </ScrollView>

      <AlertDialog open={askSignOut} onOpenChange={setAskSignOut}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Sign out?</AlertDialogTitle>
            <AlertDialogDescription>Your courses and progress stay with your account.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              <Text>Cancel</Text>
            </AlertDialogCancel>
            <AlertDialogAction onPress={signOut}>
              <Text>Sign out</Text>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </View>
  );
}
