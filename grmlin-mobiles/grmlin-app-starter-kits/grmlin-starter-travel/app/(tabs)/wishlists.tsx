import { HeartIcon } from 'lucide-react-native';
import { ScrollView, useWindowDimensions, View } from 'react-native';

import { TabHeader } from '@/components/app/bits';
import { ExperienceCard, StayCard } from '@/components/stays/cards';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { experience, stay } from '@/lib/stays/sample';
import { useStays } from '@/lib/stays/store';

export default function Wishlists() {
  const { saved } = useStays();
  const { width } = useWindowDimensions();
  const stays = saved.map((id) => stay(id)).filter((s) => !!s);
  const things = saved.map((id) => experience(id)).filter((x) => !!x);

  return (
    <View className="flex-1 bg-background">
      <TabHeader title="Wishlists" />
      <ScrollView contentContainerClassName="gap-section px-screen pb-section pt-item">
        {!saved.length ? (
          <View className="items-center gap-group py-section">
            <Icon as={HeartIcon} size={32} className="text-muted-foreground" />
            <Text variant="heading">Nothing saved yet</Text>
            <Text className="text-center text-muted-foreground">Tap the heart on a place or an experience to keep it here.</Text>
          </View>
        ) : null}
        {stays.length ? (
          <View className="gap-section">
            <Text variant="heading">Places to stay</Text>
            {stays.map((s) => (
              <StayCard key={s.id} s={s} />
            ))}
          </View>
        ) : null}
        {things.length ? (
          <View className="gap-item">
            <Text variant="heading">Things to do</Text>
            <View className="flex-row flex-wrap justify-between gap-y-section">
              {things.map((x) => (
                <ExperienceCard key={x.id} x={x} width={(width - 48 - 16) / 2} />
              ))}
            </View>
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}
