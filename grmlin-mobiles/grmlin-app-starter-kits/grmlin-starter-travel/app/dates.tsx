import { router, useLocalSearchParams } from 'expo-router';
import * as React from 'react';
import { ScrollView, View } from 'react-native';

import { RangeCalendar } from '@/components/stays/range-calendar';
import { BottomBar } from '@/components/screen';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { dayKey, isBooked, nightsBetween, rangeLabel } from '@/lib/stays/logic';
import { stay } from '@/lib/stays/sample';
import { setDates, useStays } from '@/lib/stays/store';

// Pick check-in and check-out. From a listing (?stay=), its taken nights
// are crossed out.
export default function Dates() {
  const params = useLocalSearchParams<{ stay?: string }>();
  const s = params.stay ? stay(params.stay) : undefined;
  const st = useStays();
  const [start, setStart] = React.useState(st.checkIn);
  const [end, setEnd] = React.useState(st.checkOut);
  const nights = start && end ? nightsBetween(start, end) : 0;

  return (
    <View className="flex-1 bg-background">
      <View className="gap-line border-b border-hairline border-border px-screen py-item">
        <Text variant="heading">{start && end ? `${nights} ${nights === 1 ? 'night' : 'nights'}` : start ? 'Now pick check-out' : 'Pick check-in'}</Text>
        <Text variant="callout" className="text-muted-foreground">
          {start && end ? rangeLabel(start, end) : s ? `At ${s.title}. Crossed-out nights are taken.` : 'Tap a day to start, then the day you leave.'}
        </Text>
      </View>
      <ScrollView contentContainerClassName="px-screen py-item">
        <RangeCalendar
          from={dayKey()}
          start={start}
          end={end}
          onChange={(a, b) => {
            setStart(a);
            setEnd(b);
          }}
          blocked={s ? (d) => isBooked(s, d) : undefined}
        />
      </ScrollView>
      <BottomBar>
        <View className="flex-row gap-item">
          <Button
            variant="secondary"
            size="lg"
            onPress={() => {
              setStart(null);
              setEnd(null);
            }}>
            <Text>Clear</Text>
          </Button>
          <Button
            size="lg"
            className="flex-1"
            disabled={!!start && !end}
            onPress={() => {
              setDates(start, end);
              router.back();
            }}>
            <Text>{start && end ? 'Save dates' : 'Any week'}</Text>
          </Button>
        </View>
      </BottomBar>
    </View>
  );
}
