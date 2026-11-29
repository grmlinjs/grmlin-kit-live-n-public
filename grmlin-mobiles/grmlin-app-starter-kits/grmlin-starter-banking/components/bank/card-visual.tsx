import { LinearGradient } from 'expo-linear-gradient';
import { SnowflakeIcon } from 'lucide-react-native';
import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import type { BankCard, CardBrand, CardTone } from '@/lib/bank/types';
import { cn } from '@/lib/utils';

// A payment card, drawn (no card images): the Grmlin green, ink or sky.
// The card is 1.586 wide for 1 tall, the size of a real bank card.

const GRADIENTS: Record<CardTone, [string, string]> = {
  green: ['#00a63e', '#5ee08f'],
  ink: ['#18181b', '#3f3f46'],
  sky: ['#0284c7', '#7dd3fc'],
};
const INK_TEXT: Record<CardTone, boolean> = { green: true, ink: false, sky: true };

function BrandMark({ brand, dark }: { brand: CardBrand; dark: boolean }) {
  if (brand === 'mastercard')
    return (
      <Svg width={44} height={28} accessibilityLabel="Mastercard">
        <Circle cx={15} cy={14} r={13} fill="#eb001b" opacity={0.9} />
        <Circle cx={29} cy={14} r={13} fill="#f79e1b" opacity={0.85} />
      </Svg>
    );
  return (
    <Text className={cn('text-[20px] font-semibold italic tracking-tight', dark ? 'text-[#18181b]' : 'text-white')}>
      {brand === 'visa' ? 'VISA' : 'AMEX'}
    </Text>
  );
}

export function CardVisual({
  card,
  width,
  className,
}: {
  card: Pick<BankCard, 'brand' | 'tone' | 'number' | 'expiry' | 'type'> & { frozen?: boolean; holder?: string };
  width: number;
  className?: string;
}) {
  const dark = INK_TEXT[card.tone];
  const fg = dark ? 'text-[#18181b]' : 'text-white';
  const last4 = card.number.slice(-4) || '••••';

  return (
    <View style={{ width, height: width / 1.586 }} className={cn('overflow-hidden rounded-[20px]', className)}>
      <LinearGradient
        colors={GRADIENTS[card.tone]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ flex: 1, padding: 20, justifyContent: 'space-between' }}>
        <View className="flex-row items-start justify-between">
          <Text className={cn('font-display text-[20px]', fg)}>grmlin</Text>
          <Text className={cn('text-[13px] font-medium opacity-80', fg)}>{card.type}</Text>
        </View>
        <View className="flex-row items-end justify-between">
          <View className="gap-1">
            <Text className={cn('text-[17px] font-medium tracking-widest', fg)} style={{ fontVariant: ['tabular-nums'] }}>
              •••• {last4}
            </Text>
            <Text className={cn('text-[13px] opacity-80', fg)} style={{ fontVariant: ['tabular-nums'] }}>
              {card.expiry || 'MM/YY'}
            </Text>
          </View>
          <BrandMark brand={card.brand} dark={dark} />
        </View>
      </LinearGradient>
      {card.frozen ? (
        <View className="absolute inset-0 items-center justify-center gap-2 bg-black/45">
          <Icon as={SnowflakeIcon} size={30} className="text-white" />
          <Text className="font-semibold text-white">Frozen</Text>
        </View>
      ) : null}
    </View>
  );
}

/** Visa starts with 4, Mastercard with 5 or 2, Amex with 3. */
export function brandFromNumber(number: string): CardBrand {
  if (/^3[47]/.test(number)) return 'amex';
  if (/^(5[1-5]|2[2-7])/.test(number)) return 'mastercard';
  return 'visa';
}
