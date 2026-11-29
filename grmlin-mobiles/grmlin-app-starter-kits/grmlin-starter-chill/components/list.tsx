import { Link, type Href } from 'expo-router';
import { ChevronRightIcon, type LucideIcon } from 'lucide-react-native';
import * as React from 'react';
import { Pressable, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';

// Grouped rows: what settings, profile and account screens are built from
// (theme-base.md 4.4). One box, hairlines between rows inset to the text.

export function ListGroup({
  title,
  footer,
  children,
}: {
  title?: string;
  footer?: string;
  children: React.ReactNode;
}) {
  const rows = React.Children.toArray(children).filter(Boolean);
  return (
    <View className="gap-group">
      {title ? (
        <Text variant="callout" className="px-1 font-medium text-muted-foreground">
          {title}
        </Text>
      ) : null}
      <View className="overflow-hidden rounded-card border border-hairline border-border bg-card">
        {rows.map((row, i) =>
          React.isValidElement<RowProps>(row) ? React.cloneElement(row, { first: i === 0 }) : row
        )}
      </View>
      {footer ? (
        <Text variant="callout" className="px-1 text-muted-foreground">
          {footer}
        </Text>
      ) : null}
    </View>
  );
}

type RowProps = {
  title: string;
  /** A second line under the title (the row grows to 72). */
  detail?: string;
  icon?: LucideIcon;
  /** Shown on the right, muted: the current setting ("System", "On"). */
  value?: string;
  /** Opens a screen; adds the chevron. */
  href?: Href;
  onPress?: () => void;
  /** Something of its own on the right: a switch, a tick. The whole row still taps. */
  right?: React.ReactNode;
  destructive?: boolean;
  /** Set by ListGroup: the first row has no hairline above it. */
  first?: boolean;
};

export function ListRow({
  title,
  detail,
  icon,
  value,
  href,
  onPress,
  right,
  destructive,
  first,
}: RowProps) {
  const body = (
    <Pressable
      onPress={href ? undefined : onPress}
      disabled={!href && !onPress}
      accessibilityRole={href || onPress ? 'button' : undefined}
      className={cn(
        'flex-row items-center gap-item pl-item active:bg-muted',
        detail ? 'min-h-[72px]' : 'min-h-14'
      )}>
      {icon ? (
        <Icon
          as={icon}
          size={20}
          className={cn('shrink-0', destructive ? 'text-destructive' : 'text-muted-foreground')}
        />
      ) : null}
      <View
        className={cn(
          'min-w-0 flex-1 flex-row items-center gap-group self-stretch pr-item',
          !first && 'border-t border-hairline border-border'
        )}>
        <View className="min-w-0 flex-1 justify-center gap-line py-3">
          <Text numberOfLines={1} className={cn(destructive && 'text-destructive')}>
            {title}
          </Text>
          {detail ? (
            <Text variant="callout" numberOfLines={2} className="text-muted-foreground">
              {detail}
            </Text>
          ) : null}
        </View>
        {value ? (
          <Text numberOfLines={1} className="max-w-[45%] text-muted-foreground">
            {value}
          </Text>
        ) : null}
        {right}
        {href ? (
          <Icon as={ChevronRightIcon} size={18} className="shrink-0 text-muted-foreground" />
        ) : null}
      </View>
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
