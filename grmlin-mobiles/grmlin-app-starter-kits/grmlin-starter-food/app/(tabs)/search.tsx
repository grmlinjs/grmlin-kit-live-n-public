import { useLocalSearchParams, router } from 'expo-router';
import { ClockIcon, SearchIcon, XIcon } from 'lucide-react-native';
import * as React from 'react';
import { Image, Pressable, ScrollView, TextInput, View } from 'react-native';

import { Panel, TabHeader } from '@/components/app/bits';
import { Chips } from '@/components/app/chips';
import { RestaurantCard } from '@/components/eats/cards';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { IMG } from '@/lib/eats/images';
import { money, search, searchDishes } from '@/lib/eats/logic';
import { CUISINES, restaurant } from '@/lib/eats/sample';
import { clearRecent, rememberSearch, useEats } from '@/lib/eats/store';
import type { CuisineId } from '@/lib/eats/types';
import { FONTS } from '@/lib/theme';
import { useColorScheme } from '@/lib/useColorScheme';
import { cn } from '@/lib/utils';

const OPTIONS = [{ value: 'all', label: 'All' }, ...CUISINES.map((c) => ({ value: c.id, label: c.label }))] as { value: CuisineId | 'all'; label: string }[];

export default function Search() {
  const params = useLocalSearchParams<{ cuisine?: CuisineId }>();
  const { recent } = useEats();
  const { colors } = useColorScheme();
  const [q, setQ] = React.useState('');
  const [cuisine, setCuisine] = React.useState<CuisineId | 'all'>(params.cuisine ?? 'all');

  // Home's cuisine circles open this tab with one picked: follow a new pick.
  const [seen, setSeen] = React.useState(params.cuisine);
  if (params.cuisine !== seen) {
    setSeen(params.cuisine);
    if (params.cuisine) setCuisine(params.cuisine);
  }

  const results = search(q, cuisine);
  const dishes = searchDishes(q);

  return (
    <View className="flex-1 bg-background">
      <TabHeader title="Search" />
      <View className="gap-item px-screen pb-item">
        <View className="h-[52px] flex-row items-center gap-group rounded-full border border-hairline border-border bg-card px-item">
          <Icon as={SearchIcon} size={20} className="text-muted-foreground" />
          <TextInput
            value={q}
            onChangeText={setQ}
            onSubmitEditing={() => rememberSearch(q)}
            placeholder="Restaurants, dishes, cuisines"
            placeholderTextColor={colors.mutedForeground}
            returnKeyType="search"
            accessibilityLabel="Search"
            className="h-full min-w-0 flex-1 text-foreground"
            style={{ fontFamily: FONTS.regular, fontSize: 17 }}
          />
          {q ? (
            <Pressable onPress={() => setQ('')} hitSlop={10} accessibilityRole="button" accessibilityLabel="Clear search">
              <Icon as={XIcon} size={18} className="text-muted-foreground" />
            </Pressable>
          ) : null}
        </View>
        <Chips options={OPTIONS} value={cuisine} onChange={setCuisine} />
      </View>

      <ScrollView keyboardDismissMode="on-drag" keyboardShouldPersistTaps="handled" contentContainerClassName="gap-section px-screen pb-section pt-group">
        {!q && recent.length ? (
          <View className="gap-group">
            <View className="flex-row items-center justify-between">
              <Text variant="subheading">Recent</Text>
              <Pressable onPress={clearRecent} hitSlop={10} accessibilityRole="button">
                <Text variant="callout" className="text-brand-text">
                  Clear
                </Text>
              </Pressable>
            </View>
            <View className="flex-row flex-wrap gap-group">
              {recent.map((t) => (
                <Pressable key={t} onPress={() => setQ(t)} accessibilityRole="button" className="h-9 flex-row items-center gap-1.5 rounded-full bg-muted px-3 active:opacity-70">
                  <Icon as={ClockIcon} size={14} className="text-muted-foreground" />
                  <Text variant="callout">{t}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        ) : null}

        {dishes.length ? (
          <View className="gap-group">
            <Text variant="subheading">Dishes</Text>
            <Panel>
              {dishes.map((d, i) => (
                <Pressable
                  key={d.id}
                  onPress={() => {
                    rememberSearch(q);
                    router.push({ pathname: '/dish/[id]', params: { id: d.id } });
                  }}
                  accessibilityRole="button"
                  className={cn('flex-row items-center gap-item py-3 active:opacity-70', i > 0 && 'border-t border-hairline border-border')}>
                  <Image source={IMG[d.image]} className="size-12 rounded-field bg-muted" />
                  <View className="min-w-0 flex-1 gap-line">
                    <Text numberOfLines={1} className="font-medium">
                      {d.name}
                    </Text>
                    <Text variant="callout" className="text-muted-foreground">
                      {restaurant(d.restaurantId)?.name} · {money(d.price)}
                    </Text>
                  </View>
                </Pressable>
              ))}
            </Panel>
          </View>
        ) : null}

        <View className="gap-section">
          <Text variant="subheading">
            {results.length} {results.length === 1 ? 'restaurant' : 'restaurants'}
          </Text>
          {results.map((r) => (
            <RestaurantCard key={r.id} r={r} />
          ))}
          {!results.length ? (
            <Text className="text-muted-foreground">Nothing matches. Try another word, or pick All.</Text>
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
}
