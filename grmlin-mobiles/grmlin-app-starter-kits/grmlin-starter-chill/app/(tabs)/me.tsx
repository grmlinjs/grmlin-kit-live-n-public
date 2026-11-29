import { useActionSheet } from '@expo/react-native-action-sheet';
import { ClockIcon, FlameIcon, GlobeIcon, HeartIcon, HelpCircleIcon, LogOutIcon, PaletteIcon, PlayIcon, ShieldCheckIcon, TargetIcon, UserRoundPenIcon } from 'lucide-react-native';
import * as React from 'react';
import { ScrollView, View } from 'react-native';

import { TabHeader } from '@/components/app/bits';
import { StatTile } from '@/components/zen/stat-tile';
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
import { Text } from '@/components/ui/text';
import { LANGUAGES } from '@/lib/zen/data';
import { streak, totals } from '@/lib/zen/stats';
import { setDailyGoal, signOut, useCalm } from '@/lib/zen/store';
import { initials, useProfile } from '@/lib/sample/profile';
import { useColorScheme } from '@/lib/useColorScheme';

const GOALS = [5, 10, 15, 20];

export default function Me() {
  const calm = useCalm();
  const profile = useProfile();
  const { colors, isDarkColorScheme } = useColorScheme();
  const { showActionSheetWithOptions } = useActionSheet();
  const [askSignOut, setAskSignOut] = React.useState(false);
  const t = totals(calm.history);
  const language = LANGUAGES.find(([c]) => c === calm.language)?.[1] ?? 'English';

  function pickGoal() {
    const options = [...GOALS.map((g) => `${g} minutes`), 'Cancel'];
    showActionSheetWithOptions(
      {
        title: 'Daily goal',
        message: 'How long you want to practise each day.',
        options,
        cancelButtonIndex: options.length - 1,
        tintColor: colors.foreground,
        containerStyle: { backgroundColor: colors.card },
        titleTextStyle: { color: colors.foreground },
        messageTextStyle: { color: colors.mutedForeground },
        userInterfaceStyle: isDarkColorScheme ? 'dark' : 'light',
      },
      (i) => {
        const g = GOALS[i ?? -1];
        if (g) setDailyGoal(g);
      }
    );
  }

  return (
    <View className="flex-1 bg-background">
      <TabHeader title="Profile" />
      <ScrollView contentContainerClassName="gap-section px-screen pb-section pt-item">
        <View className="flex-row items-center gap-item">
          <Avatar alt={profile.name} className="size-16">
            {profile.photo ? <AvatarImage source={{ uri: profile.photo }} /> : null}
            <AvatarFallback>
              <Text variant="heading" className="text-muted-foreground">
                {initials(profile.name)}
              </Text>
            </AvatarFallback>
          </Avatar>
          <View className="min-w-0 flex-1 gap-line">
            <Text variant="heading" numberOfLines={1}>
              {profile.name}
            </Text>
            <Text variant="callout" numberOfLines={1} className="text-muted-foreground">
              {profile.email}
            </Text>
          </View>
        </View>

        <View className="flex-row gap-group">
          <StatTile icon={FlameIcon} value={streak(calm.history)} label="Day streak" />
          <StatTile icon={PlayIcon} value={t.sessions} label="Sessions" />
          <StatTile icon={ClockIcon} value={t.minutes} label="Minutes" />
        </View>

        <ListGroup title="Your practice">
          <ListRow icon={HeartIcon} title="Favourites" value={calm.favorites.length ? String(calm.favorites.length) : undefined} href="/favorites" />
          <ListRow icon={TargetIcon} title="Daily goal" value={`${calm.dailyGoalMinutes} min`} onPress={pickGoal} />
        </ListGroup>

        <ListGroup title="Settings">
          <ListRow icon={UserRoundPenIcon} title="Profile" detail="Name, email, photo" href="/profile/edit" />
          <ListRow icon={ShieldCheckIcon} title="Account and security" href="/profile/account" />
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
            <AlertDialogDescription>Your streak and favourites stay with your account.</AlertDialogDescription>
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
