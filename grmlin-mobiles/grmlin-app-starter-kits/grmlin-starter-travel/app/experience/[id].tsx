import { router, useLocalSearchParams } from 'expo-router';
import { CheckIcon, ChevronLeftIcon, ClockIcon, MapPinIcon } from 'lucide-react-native';
import * as React from 'react';
import { Alert, Image, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { HostFace, Rating, SaveButton } from '@/components/stays/cards';
import { Stepper } from '@/components/stays/stepper';
import { BottomBar } from '@/components/screen';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { IMG } from '@/lib/stays/images';
import { money } from '@/lib/stays/logic';
import { experience } from '@/lib/stays/sample';

export default function ExperiencePage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const [people, setPeople] = React.useState(2);
  const x = experience(id);
  if (!x) return null;

  return (
    <View className="flex-1 bg-background">
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
        <Image source={IMG[x.image]} className="w-full bg-muted" style={{ height: 460 }} accessibilityIgnoresInvertColors />
        <View className="-mt-[30px] gap-section rounded-t-sheet bg-background px-screen pt-section">
          <View className="gap-group">
            <Text variant="title">{x.title}</Text>
            <Rating value={x.rating} count={x.reviewCount} />
            <View className="flex-row flex-wrap gap-x-item gap-y-line">
              <View className="flex-row items-center gap-1">
                <Icon as={MapPinIcon} size={16} className="text-muted-foreground" />
                <Text variant="callout" className="text-muted-foreground">
                  {x.place}
                </Text>
              </View>
              <View className="flex-row items-center gap-1">
                <Icon as={ClockIcon} size={16} className="text-muted-foreground" />
                <Text variant="callout" className="text-muted-foreground">
                  {x.hours} {x.hours === 1 ? 'hour' : 'hours'}
                </Text>
              </View>
            </View>
          </View>
          <View className="flex-row items-center gap-item border-y border-hairline border-border py-item">
            <HostFace name={x.host.name} />
            <Text className="flex-1 font-semibold">Hosted by {x.host.name}</Text>
          </View>
          <Text>{x.description}</Text>
          <View className="gap-item">
            <Text variant="heading">What&apos;s included</Text>
            {x.includes.map((i) => (
              <View key={i} className="flex-row items-center gap-item">
                <Icon as={CheckIcon} size={18} className="text-brand-text" />
                <Text>{i}</Text>
              </View>
            ))}
          </View>
          <View className="flex-row items-center justify-between">
            <Text variant="subheading">People</Text>
            <Stepper value={people} onChange={setPeople} min={1} max={8} label="people" />
          </View>
        </View>
      </ScrollView>

      <View pointerEvents="box-none" className="absolute inset-x-0 top-0 flex-row items-center justify-between px-item" style={{ paddingTop: insets.top + 4 }}>
        <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Back" className="size-11 items-center justify-center rounded-full bg-background/90 active:opacity-70">
          <Icon as={ChevronLeftIcon} size={20} className="text-foreground" />
        </Pressable>
        <SaveButton id={x.id} className="size-11 bg-background/90" />
      </View>

      <BottomBar>
        <View className="flex-row items-center gap-item">
          <View className="flex-1 gap-line">
            <Text className="font-semibold">{money(x.price * people)}</Text>
            <Text variant="callout" className="text-muted-foreground">
              {money(x.price)} a person
            </Text>
          </View>
          <Button size="lg" className="px-8" onPress={() => Alert.alert('Booked (sample)', `${x.title} for ${people}. A real app picks a time slot and takes payment here.`)}>
            <Text>Book</Text>
          </Button>
        </View>
      </BottomBar>
    </View>
  );
}
