import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { CreditCardIcon, GaugeIcon, KeyRoundIcon, LockOpenIcon, PlusIcon, SlidersHorizontalIcon, SnowflakeIcon, SunIcon } from 'lucide-react-native';
import * as React from 'react';
import { FlatList, Pressable, ScrollView, useWindowDimensions, View } from 'react-native';

import { ActionButton, HeaderIcon, TabHeader } from '@/components/bank/bits';
import { CardVisual } from '@/components/bank/card-visual';
import { ListGroup, ListRow } from '@/components/list';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { setFrozen, useBank } from '@/lib/bank/store';

const GAP = 12;

export default function Cards() {
  const { cards } = useBank();
  const params = useLocalSearchParams<{ card?: string }>();
  const { width } = useWindowDimensions();
  const cardWidth = Math.min(width - 64, 340);
  const side = (width - cardWidth) / 2;
  const list = React.useRef<FlatList>(null);
  const [index, setIndex] = React.useState(0);
  const [askFreeze, setAskFreeze] = React.useState(false);
  const card = cards[Math.min(index, cards.length - 1)];

  // Opened from a card on Home: show that card.
  React.useEffect(() => {
    const i = cards.findIndex((c) => c.id === params.card);
    if (i >= 0) {
      setIndex(i);
      requestAnimationFrame(() => list.current?.scrollToOffset({ offset: i * (cardWidth + GAP), animated: false }));
    }
  }, [params.card, cards, cardWidth]);

  const onViewable = React.useRef(({ viewableItems }: { viewableItems: { index?: number | null }[] }) => {
    const first = viewableItems.find((v) => typeof v.index === "number");
    if (first?.index != null) setIndex(first.index);
  }).current;

  function freeze() {
    if (!card) return;
    if (card.frozen) {
      setFrozen(card.id, false);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else setAskFreeze(true);
  }

  const items = [...cards.map((c) => ({ type: 'card' as const, card: c })), { type: 'add' as const }];

  return (
    <View className="flex-1 bg-background">
      <TabHeader title="Cards" right={<HeaderIcon icon={PlusIcon} label="Add a card" href="/card/add" />} />
      <ScrollView>
          <FlatList
            ref={list}
            data={items}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(it, i) => (it.type === 'card' ? it.card.id : `add${i}`)}
            snapToInterval={cardWidth + GAP}
            decelerationRate="fast"
            contentContainerStyle={{ paddingHorizontal: side, gap: GAP, paddingVertical: 8 }}
            onViewableItemsChanged={onViewable}
            viewabilityConfig={{ itemVisiblePercentThreshold: 60 }}
            renderItem={({ item }) =>
              item.type === 'card' ? (
                <CardVisual card={item.card} width={cardWidth} />
              ) : (
                <Pressable
                  onPress={() => router.push('/card/add')}
                  accessibilityRole="button"
                  accessibilityLabel="Add a card"
                  style={{ width: cardWidth, height: cardWidth / 1.586 }}
                  className="items-center justify-center gap-group rounded-[20px] border-2 border-dashed border-border active:bg-muted">
                  <Icon as={PlusIcon} size={28} className="text-muted-foreground" />
                  <Text className="font-medium text-muted-foreground">Add a card</Text>
                </Pressable>
              )
            }
          />
          {card && index < cards.length ? (
            <View className="gap-section px-screen pb-section pt-item">
              <View className="items-center gap-line">
                <Text variant="subheading">
                  {card.type} · •••• {card.number.slice(-4)}
                </Text>
                <Text variant="callout" className="text-muted-foreground">
                  {card.frozen ? 'Frozen: payments and withdrawals are blocked' : 'Ready to use'}
                </Text>
              </View>
              <View className="flex-row justify-around">
                <ActionButton icon={KeyRoundIcon} label="Show PIN" href={`/card/pin?id=${card.id}`} />
                <ActionButton icon={CreditCardIcon} label="Card details" href={`/card/details?id=${card.id}`} />
                <ActionButton
                  icon={card.frozen ? SunIcon : SnowflakeIcon}
                  label={card.frozen ? 'Unfreeze' : 'Freeze'}
                  onPress={freeze}
                  active={card.frozen}
                />
              </View>
              <ListGroup title="Manage card">
                <ListRow icon={SlidersHorizontalIcon} title="Card controls" detail="Online, contactless, cash" href={`/card/controls?id=${card.id}`} />
                <ListRow icon={LockOpenIcon} title="Unblock PIN" href={`/card/unblock?id=${card.id}`} />
                <ListRow icon={GaugeIcon} title="Limits" detail="Daily and monthly" href="/limits" />
              </ListGroup>
            </View>
          ) : (
            <View className="items-center gap-line px-screen pt-section">
              <Text variant="subheading">Add a card</Text>
              <Text variant="callout" className="text-center text-muted-foreground">
                Add a debit or credit card to pay and track it here.
              </Text>
            </View>
          )}
      </ScrollView>

      <AlertDialog open={askFreeze} onOpenChange={setAskFreeze}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Freeze this card?</AlertDialogTitle>
            <AlertDialogDescription>
              Payments and cash withdrawals stop until you unfreeze it. Direct debits keep working.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              <Text>Cancel</Text>
            </AlertDialogCancel>
            <AlertDialogAction
              onPress={() => {
                if (card) setFrozen(card.id, true);
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
              }}>
              <Text>Freeze card</Text>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </View>
  );
}
