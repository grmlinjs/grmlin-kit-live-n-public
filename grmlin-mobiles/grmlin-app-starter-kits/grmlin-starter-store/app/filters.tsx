import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { CheckIcon } from 'lucide-react-native';
import * as React from 'react';
import { Pressable, View } from 'react-native';

import { Chips } from '@/components/app/chips';
import { Sheet } from '@/components/app/sheet';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { filterProducts, NO_FILTERS } from '@/lib/shoes/logic';
import { ALL_SIZES, PRODUCTS } from '@/lib/shoes/sample';
import { setFilters, useShoes } from '@/lib/shoes/store';
import type { Filters, Sort } from '@/lib/shoes/types';
import { cn } from '@/lib/utils';

const SORTS: { value: Sort; label: string }[] = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-low', label: 'Price: low to high' },
  { value: 'price-high', label: 'Price: high to low' },
  { value: 'rating', label: 'Top rated' },
];
const PRICES = [
  { value: 'any', label: 'Any price' },
  { value: '10000', label: 'Under £100' },
  { value: '13000', label: 'Under £130' },
  { value: '16000', label: 'Under £160' },
];
// Whole sizes in the grid keep it short; halves are in stock on the product page.
const GRID_SIZES = ALL_SIZES.filter((s) => s >= 4 && Number.isInteger(s));

export default function FiltersSheet() {
  const { filters } = useShoes();
  const [f, setF] = React.useState<Filters>(filters);
  const count = filterProducts(PRODUCTS, 'All', f).length;
  const pick = (change: Partial<Filters>) => {
    Haptics.selectionAsync();
    setF((x) => ({ ...x, ...change }));
  };

  return (
    <Sheet title="Filter and sort">
      <View className="gap-group">
        <Text variant="subheading">Sort by</Text>
        <View className="rounded-card border border-hairline border-border bg-card px-item">
          {SORTS.map((s, i) => (
            <Pressable
              key={s.value}
              onPress={() => pick({ sort: s.value })}
              accessibilityRole="radio"
              accessibilityState={{ checked: f.sort === s.value }}
              className={cn('min-h-12 flex-row items-center justify-between py-2 active:opacity-70', i > 0 && 'border-t border-hairline border-border')}>
              <Text className={cn(f.sort === s.value && 'font-semibold')}>{s.label}</Text>
              {f.sort === s.value ? <Icon as={CheckIcon} size={18} className="text-brand-text" /> : null}
            </Pressable>
          ))}
        </View>
      </View>

      <View className="gap-group">
        <Text variant="subheading">Size (UK)</Text>
        <View className="-m-1 flex-row flex-wrap">
          {GRID_SIZES.map((s) => {
            const on = f.sizes.includes(s);
            return (
              <Pressable key={s} onPress={() => pick({ sizes: on ? f.sizes.filter((x) => x !== s) : [...f.sizes, s] })} accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={`UK ${s}`} className="w-1/5 p-1">
                <View className={cn('h-12 items-center justify-center rounded-field border', on ? 'border-foreground bg-foreground' : 'border-border')}>
                  <Text className={cn('font-semibold', on && 'text-background')}>{s}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View className="gap-group">
        <Text variant="subheading">Price</Text>
        <Chips options={PRICES} value={f.maxPrice === null ? 'any' : String(f.maxPrice)} onChange={(v) => pick({ maxPrice: v === 'any' ? null : Number(v) })} />
      </View>

      <View className="flex-row gap-item">
        <Button variant="secondary" size="lg" className="flex-1" onPress={() => setF(NO_FILTERS)}>
          <Text>Clear</Text>
        </Button>
        <Button
          size="lg"
          className="flex-[2]"
          disabled={!count}
          onPress={() => {
            setFilters(f);
            router.back();
          }}>
          <Text>{count ? `Show ${count} ${count === 1 ? 'shoe' : 'shoes'}` : 'No matches'}</Text>
        </Button>
      </View>
    </Sheet>
  );
}
