import * as Haptics from 'expo-haptics';
import {
  FlagIcon,
  HandHeartIcon,
  HeartIcon,
  MessageCircleHeartIcon,
  RotateCcwIcon,
  ScaleIcon,
  SettingsIcon,
  ShieldCheckIcon,
  TargetIcon,
  UserRoundPenIcon,
} from 'lucide-react-native';
import { Alert, ScrollView, View } from 'react-native';

import { TabHeader } from '@/components/app/bits';
import { ListGroup, ListRow } from '@/components/list';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Text } from '@/components/ui/text';
import { formatWeight } from '@/lib/fit/logic';
import { cheer } from '@/lib/fit/motivation';
import { resetFit, setMotivation, setUnit, useFit } from '@/lib/fit/store';
import type { MotivationMode } from '@/lib/fit/types';
import { initials, useProfile } from '@/lib/sample/profile';

const MODES: { value: MotivationMode; label: string }[] = [
  { value: 'sometimes', label: 'Sometimes' },
  { value: 'often', label: 'Often' },
  { value: 'off', label: 'Off' },
];

export default function Me() {
  const fit = useFit();
  const profile = useProfile();
  const mode = MODES.find((m) => m.value === fit.motivation)!;

  return (
    <View className="flex-1 bg-background">
      <TabHeader title="Me" />
      <ScrollView contentContainerClassName="gap-section px-screen pb-section pt-item">
        <View className="items-center gap-item">
          <Avatar alt={profile.name} className="size-20">
            {profile.photo ? <AvatarImage source={{ uri: profile.photo }} /> : null}
            <AvatarFallback>
              <Text variant="heading" className="text-muted-foreground">
                {initials(profile.name)}
              </Text>
            </AvatarFallback>
          </Avatar>
          <View className="items-center gap-line">
            <Text variant="title">{profile.name}</Text>
            <Text variant="callout" className="text-muted-foreground">
              Goal {formatWeight(fit.goal.goalW10, fit.unit)}
            </Text>
          </View>
        </View>

        {/* Her why, where she'll see it. */}
        <View className="gap-group rounded-card bg-primary/15 p-item">
          <Text variant="caption" className="font-medium text-brand-text">
            MY WHY
          </Text>
          <Text variant="subheading">{fit.goal.why || 'Add the reason you started. It helps on hard days.'}</Text>
        </View>

        <ListGroup title="My plan">
          <ListRow icon={FlagIcon} title="My goal and my why" detail={`From ${formatWeight(fit.goal.startW10, fit.unit)} to ${formatWeight(fit.goal.goalW10, fit.unit)}`} href="/goal" />
          <ListRow icon={TargetIcon} title="Daily targets" detail={`${fit.targets.kcal.toLocaleString('en-GB')} kcal · ${fit.targets.protein}g protein · ${fit.targets.steps.toLocaleString('en-GB')} steps`} href="/targets" />
          <ListRow
            icon={ScaleIcon}
            title="Weights in"
            value={fit.unit === 'kg' ? 'Kilograms' : 'Pounds'}
            onPress={() => {
              Haptics.selectionAsync();
              setUnit(fit.unit === 'kg' ? 'lb' : 'kg');
            }}
          />
        </ListGroup>

        <ListGroup title="Motivation" footer="Pop-up words slide down now and then while the app is open, and after you log something.">
          <ListRow icon={HeartIcon} title="My words" detail={`${fit.saved.length} kept · add your own`} href="/words" />
          <ListRow
            icon={MessageCircleHeartIcon}
            title="Pop-up words"
            value={mode.label}
            onPress={() => {
              Haptics.selectionAsync();
              const next = MODES[(MODES.indexOf(mode) + 1) % MODES.length]!.value;
              setMotivation(next);
              if (next !== 'off') setTimeout(() => cheer('any'), 50);
            }}
          />
          <ListRow icon={HandHeartIcon} title="Having a hard day?" href="/hard-day" />
        </ListGroup>

        <ListGroup title="Account">
          <ListRow icon={UserRoundPenIcon} title="Edit profile" detail="Name, photo, email" href="/profile/edit" />
          <ListRow icon={ShieldCheckIcon} title="Account" detail="Password, two-factor, your data" href="/profile/account" />
          <ListRow icon={SettingsIcon} title="Settings" detail="Appearance, about" href="/profile/settings" />
        </ListGroup>

        <ListGroup footer="Sample data: everything stays on this phone.">
          <ListRow
            icon={RotateCcwIcon}
            title="Start again with the sample"
            destructive
            onPress={() =>
              Alert.alert('Start again?', 'This clears what you logged and puts the sample back.', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Start again', style: 'destructive', onPress: resetFit },
              ])
            }
          />
        </ListGroup>
      </ScrollView>
    </View>
  );
}
