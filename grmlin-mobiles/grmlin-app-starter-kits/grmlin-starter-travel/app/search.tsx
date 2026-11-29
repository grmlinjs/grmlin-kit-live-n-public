import { Link, useLocalSearchParams } from 'expo-router';
import { ClockIcon, MapPinIcon, SearchIcon, XIcon } from 'lucide-react-native';
import * as React from 'react';
import { Pressable, ScrollView, TextInput, View } from 'react-native';

import { StayCard } from '@/components/stays/cards';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { guestCount, guestLabel, rangeLabel, searchStays } from '@/lib/stays/logic';
import { PLACES } from '@/lib/stays/sample';
import { rememberPlace, useStays } from '@/lib/stays/store';
import { FONTS } from '@/lib/theme';
import { useColorScheme } from '@/lib/useColorScheme';
import { cn } from '@/lib/utils';

// Where, when, who: then the stays that fit.
export default function Search() {
  const params = useLocalSearchParams<{ where?: string }>();
  const { checkIn, checkOut, guests, recent } = useStays();
  const { colors } = useColorScheme();
  const [where, setWhere] = React.useState(params.where ?? '');
  const results = searchStays({ where, guests: guestCount(guests) });
  const suggestions = [...recent, ...PLACES.map((p) => p.name), 'Cornwall', 'Scotland', 'Spain'].filter((x, i, a) => a.indexOf(x) === i).slice(0, 8);

  return (
    <View className="flex-1 bg-background">
      <View className="gap-group border-b border-hairline border-border px-screen pb-item pt-item">
        <View className="h-[52px] flex-row items-center gap-group rounded-full border border-hairline border-border bg-card px-item">
          <Icon as={SearchIcon} size={20} className="text-muted-foreground" />
          <TextInput
            value={where}
            onChangeText={setWhere}
            onSubmitEditing={() => rememberPlace(where)}
            placeholder="Search places"
            placeholderTextColor={colors.mutedForeground}
            returnKeyType="search"
            autoFocus={!params.where}
            accessibilityLabel="Where to"
            className="h-full min-w-0 flex-1 text-foreground"
            style={{ fontFamily: FONTS.regular, fontSize: 17 }}
          />
          {where ? (
            <Pressable onPress={() => setWhere('')} hitSlop={10} accessibilityRole="button" accessibilityLabel="Clear">
              <Icon as={XIcon} size={18} className="text-muted-foreground" />
            </Pressable>
          ) : null}
        </View>
        <View className="flex-row gap-group">
          <Link href="/dates" asChild>
            <Pressable className="h-11 flex-1 justify-center rounded-full bg-muted px-item active:opacity-70" accessibilityRole="button">
              <Text variant="callout" numberOfLines={1} className="font-medium">
                {checkIn && checkOut ? rangeLabel(checkIn, checkOut) : 'Any week'}
              </Text>
            </Pressable>
          </Link>
          <Link href="/guests" asChild>
            <Pressable className="h-11 flex-1 justify-center rounded-full bg-muted px-item active:opacity-70" accessibilityRole="button">
              <Text variant="callout" numberOfLines={1} className="font-medium">
                {guestLabel(guests)}
              </Text>
            </Pressable>
          </Link>
        </View>
      </View>

      <ScrollView keyboardDismissMode="on-drag" keyboardShouldPersistTaps="handled" contentContainerClassName="gap-section px-screen pb-section pt-item">
        {!where ? (
          <View className="gap-group">
            <Text variant="subheading">Try</Text>
            {suggestions.map((p) => (
              <Pressable
                key={p}
                onPress={() => {
                  setWhere(p);
                  rememberPlace(p);
                }}
                className="min-h-12 flex-row items-center gap-item active:opacity-70"
                accessibilityRole="button">
                <View className="size-10 items-center justify-center rounded-field bg-muted">
                  <Icon as={recent.includes(p) ? ClockIcon : MapPinIcon} size={18} className="text-foreground" />
                </View>
                <Text>{p}</Text>
              </Pressable>
            ))}
          </View>
        ) : (
          <>
            <Text variant="subheading" className={cn(!results.length && 'text-muted-foreground')}>
              {results.length ? `${results.length} ${results.length === 1 ? 'stay' : 'stays'} for ${guestLabel(guests)}` : `Nothing in "${where}" yet. Try Lisbon, Cornwall or Scotland.`}
            </Text>
            {results.map((s) => (
              <StayCard key={s.id} s={s} />
            ))}
          </>
        )}
      </ScrollView>
    </View>
  );
}
