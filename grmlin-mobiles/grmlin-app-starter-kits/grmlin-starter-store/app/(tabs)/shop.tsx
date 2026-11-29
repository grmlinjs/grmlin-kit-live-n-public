import { Link } from 'expo-router';
import { SlidersHorizontalIcon } from 'lucide-react-native';
import * as React from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { TabHeader } from '@/components/app/bits';
import { Chips } from '@/components/app/chips';
import { ProductGrid, useTabBarSpace } from '@/components/shoes/cards';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { filterCount, filterProducts } from '@/lib/shoes/logic';
import { PRODUCTS } from '@/lib/shoes/sample';
import { useShoes } from '@/lib/shoes/store';
import { CATEGORIES } from '@/lib/shoes/types';

export default function Shop() {
  const { filters } = useShoes();
  const space = useTabBarSpace();
  const [category, setCategory] = React.useState<(typeof CATEGORIES)[number]>('All');
  const list = filterProducts(PRODUCTS, category, filters);
  const n = filterCount(filters);

  return (
    <View className="flex-1 bg-background">
      <TabHeader
        title="Shop"
        right={
          <Link href="/filters" asChild>
            <Pressable accessibilityRole="button" accessibilityLabel={n ? `Filter and sort, ${n} on` : 'Filter and sort'} className="h-10 flex-row items-center gap-1.5 rounded-full bg-muted px-4 active:opacity-70">
              <Icon as={SlidersHorizontalIcon} size={16} className="text-foreground" />
              <Text variant="callout" className="font-medium">
                Filter
              </Text>
              {n ? (
                <View className="size-5 items-center justify-center rounded-full bg-primary">
                  <Text variant="micro" className="text-primary-foreground">
                    {n}
                  </Text>
                </View>
              ) : null}
            </Pressable>
          </Link>
        }
      />
      <View className="pb-item pl-screen">
        <Chips options={CATEGORIES.map((c) => ({ value: c, label: c }))} value={category} onChange={setCategory} />
      </View>
      <ScrollView contentContainerStyle={{ paddingTop: 8, paddingBottom: space }}>
        {list.length ? (
          <ProductGrid products={list} />
        ) : (
          <View className="items-center gap-group px-screen py-section">
            <Text className="font-medium">Nothing matches</Text>
            <Text variant="callout" className="text-center text-muted-foreground">
              Try another category, or clear some filters.
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
