import { ClockIcon, SearchIcon, XIcon } from 'lucide-react-native';
import * as React from 'react';
import { Pressable, ScrollView, TextInput, View } from 'react-native';

import { TabHeader } from '@/components/app/bits';
import { ProductGrid, useTabBarSpace } from '@/components/shoes/cards';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { searchProducts } from '@/lib/shoes/logic';
import { PRODUCTS } from '@/lib/shoes/sample';
import { clearRecent, rememberSearch, useShoes } from '@/lib/shoes/store';
import { FONTS } from '@/lib/theme';
import { useColorScheme } from '@/lib/useColorScheme';

export default function Search() {
  const { recent } = useShoes();
  const { colors } = useColorScheme();
  const space = useTabBarSpace();
  const [q, setQ] = React.useState('');
  const results = searchProducts(q);

  return (
    <View className="flex-1 bg-background">
      <TabHeader title="Search" />
      <View className="px-screen pb-item">
        <View className="h-[52px] flex-row items-center gap-group rounded-full border border-hairline border-border bg-card px-item">
          <Icon as={SearchIcon} size={20} className="text-muted-foreground" />
          <TextInput
            value={q}
            onChangeText={setQ}
            onSubmitEditing={() => rememberSearch(q)}
            placeholder="Shoes, styles, colours"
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
      </View>

      <ScrollView keyboardDismissMode="on-drag" keyboardShouldPersistTaps="handled" contentContainerClassName="gap-section" contentContainerStyle={{ paddingTop: 8, paddingBottom: space }}>
        {!q && recent.length ? (
          <View className="gap-group px-screen">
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

        <View className="gap-item">
          <Text variant="subheading" className="px-screen">
            {q ? `${results.length} ${results.length === 1 ? 'result' : 'results'}` : 'Popular right now'}
          </Text>
          {q && !results.length ? (
            <Text className="px-screen text-muted-foreground">Nothing for &quot;{q}&quot;. Try a style like boots or running.</Text>
          ) : (
            <ProductGrid products={q ? results : [...PRODUCTS].sort((a, b) => b.rating - a.rating).slice(0, 4)} />
          )}
        </View>
      </ScrollView>
    </View>
  );
}
