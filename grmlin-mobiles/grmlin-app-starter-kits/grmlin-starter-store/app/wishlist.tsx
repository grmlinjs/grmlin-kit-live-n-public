import { HeartIcon } from 'lucide-react-native';
import { ScrollView, View } from 'react-native';

import { ProductGrid } from '@/components/shoes/cards';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { product } from '@/lib/shoes/sample';
import { useShoes } from '@/lib/shoes/store';

export default function Wishlist() {
  const { wishlist } = useShoes();
  const list = wishlist.map((id) => product(id)).filter((p) => !!p);
  return (
    <ScrollView className="flex-1 bg-background" contentContainerStyle={{ paddingTop: 16, paddingBottom: 32 }}>
      {list.length ? (
        <ProductGrid products={list} />
      ) : (
        <View className="items-center gap-group px-screen py-section">
          <Icon as={HeartIcon} size={32} className="text-muted-foreground" />
          <Text className="font-medium">Nothing saved yet</Text>
          <Text variant="callout" className="text-center text-muted-foreground">
            Tap the heart on a shoe to keep it here.
          </Text>
        </View>
      )}
    </ScrollView>
  );
}
