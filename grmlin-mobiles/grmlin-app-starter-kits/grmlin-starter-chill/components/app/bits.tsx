import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { Link, type Href } from 'expo-router';
import { CheckIcon, CopyIcon, type LucideIcon } from 'lucide-react-native';
import * as React from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';

/** A tab's own title bar (tabs have no system header here): title and actions. */
export function TabHeader({ title, left, right }: { title?: string; left?: React.ReactNode; right?: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ paddingTop: insets.top + 8 }} className="bg-background px-screen pb-group">
      <View className="min-h-11 flex-row items-center justify-between gap-item">
        {left ?? <View />}
        <View className="flex-row items-center gap-1">{right}</View>
      </View>
      {title ? <Text variant="title">{title}</Text> : null}
    </View>
  );
}

/** A round icon button for headers: 44 to tap. Optional dot for "something new". */
export function HeaderIcon({
  icon,
  label,
  href,
  onPress,
  dot,
}: {
  icon: LucideIcon;
  label: string;
  href?: Href;
  onPress?: () => void;
  dot?: boolean;
}) {
  const button = (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      className="size-11 items-center justify-center rounded-full active:bg-muted">
      <Icon as={icon} size={22} className="text-foreground" />
      {dot ? <View className="absolute right-2.5 top-2.5 size-2.5 rounded-full border-2 border-background bg-destructive" /> : null}
    </Pressable>
  );
  return href ? (
    <Link href={href} asChild>
      {button}
    </Link>
  ) : (
    button
  );
}

/** A section heading with an optional "See all". */
export function SectionHeader({ title, href, action = 'See all' }: { title: string; href?: Href; action?: string }) {
  return (
    <View className="flex-row items-center justify-between">
      <Text variant="heading">{title}</Text>
      {href ? (
        <Link href={href} asChild>
          <Pressable hitSlop={10} accessibilityRole="link">
            <Text variant="callout" className="font-medium text-brand-text">
              {action}
            </Text>
          </Pressable>
        </Link>
      ) : null}
    </View>
  );
}

/** A big round action with its label underneath: Send, Freeze, Show PIN. */
export function ActionButton({
  icon,
  label,
  onPress,
  href,
  active,
}: {
  icon: LucideIcon;
  label: string;
  onPress?: () => void;
  href?: Href;
  active?: boolean;
}) {
  const body = (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} className="items-center gap-group">
      {({ pressed }) => (
        <>
          <View
            className={cn(
              'size-14 items-center justify-center rounded-full',
              active ? 'bg-foreground' : 'bg-primary',
              pressed && 'opacity-80'
            )}>
            <Icon as={icon} size={22} className={active ? 'text-background' : 'text-primary-foreground'} />
          </View>
          <Text variant="caption" className="text-center">
            {label}
          </Text>
        </>
      )}
    </Pressable>
  );
  return href ? (
    <Link href={href} asChild>
      {body}
    </Link>
  ) : (
    body
  );
}

/** A label over a value, with Copy: card numbers, account details. */
export function CopyRow({ label, value, copy = value, first }: { label: string; value: string; copy?: string | null; first?: boolean }) {
  const [copied, setCopied] = React.useState(false);
  return (
    <View className={cn('flex-row items-center gap-item py-3', !first && 'border-t border-hairline border-border')}>
      <View className="min-w-0 flex-1 gap-line">
        <Text variant="callout" className="text-muted-foreground">
          {label}
        </Text>
        <Text selectable className="font-medium" style={{ fontVariant: ['tabular-nums'] }}>
          {value}
        </Text>
      </View>
      {copy ? (
        <Pressable
          onPress={async () => {
            await Clipboard.setStringAsync(copy);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          }}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={copied ? `${label} copied` : `Copy ${label}`}
          className="h-9 flex-row items-center gap-1.5 rounded-full bg-muted px-3 active:opacity-70">
          <Icon as={copied ? CheckIcon : CopyIcon} size={15} className={copied ? 'text-brand-text' : 'text-foreground'} />
          <Text variant="callout" className={cn('font-medium', copied && 'text-brand-text')}>
            {copied ? 'Copied' : 'Copy'}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

/** A label and a value on one line: transaction details. */
export function DetailRow({ label, value, first }: { label: string; value: string; first?: boolean }) {
  return (
    <View className={cn('min-h-12 flex-row items-center justify-between gap-item py-3', !first && 'border-t border-hairline border-border')}>
      <Text className="text-muted-foreground">{label}</Text>
      <Text selectable numberOfLines={2} className="max-w-[60%] text-right font-medium">
        {value}
      </Text>
    </View>
  );
}

/** A box for groups of rows. */
export function Panel({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <View className={cn('rounded-card border border-hairline border-border bg-card px-item', className)}>{children}</View>
  );
}
