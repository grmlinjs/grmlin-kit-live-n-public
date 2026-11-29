import { HeartIcon } from 'lucide-react-native';
import { View } from 'react-native';

import { RestaurantCard } from '@/components/eats/cards';
import { Screen } from '@/components/screen';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { restaurant } from '@/lib/eats/sample';
import { useEats } from '@/lib/eats/store';

export default function Favourites() {
  const { favourites } = useEats();
  const list = favourites.map((id) => restaurant(id)).filter((r) => !!r);
  return (
    <Screen>
      {list.length ? (
        list.map((r) => <RestaurantCard key={r.id} r={r} />)
      ) : (
        <View className="items-center gap-group py-section">
          <Icon as={HeartIcon} size={32} className="text-muted-foreground" />
          <Text className="font-medium">No favourites yet</Text>
          <Text variant="callout" className="text-center text-muted-foreground">
            Tap the heart on a restaurant to keep it here.
          </Text>
        </View>
      )}
    </Screen>
  );
}
