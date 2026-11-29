import { ScrollView, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { cn } from '@/lib/utils';

// Every screen's frame (theme-base.md 3.2, 3.3): the page colour, the side
// margin (24, or 16 on phones under 360 wide) and room at the end so the last
// item clears the tab bar and the home bar. Screens never set their own.
export function Screen({
  children,
  scroll = true,
  className,
  footer,
}: {
  children: React.ReactNode;
  scroll?: boolean;
  className?: string;
  /** A BottomBar: stays put while the content scrolls. */
  footer?: React.ReactNode;
}) {
  const { width } = useWindowDimensions();
  const margin = width < 360 ? 16 : 24;

  const body = scroll ? (
    <ScrollView
      className="flex-1"
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ paddingHorizontal: margin, paddingTop: 16, paddingBottom: 32 }}
      contentContainerClassName={cn('gap-section', className)}>
      {children}
    </ScrollView>
  ) : (
    <View className={cn('flex-1', className)} style={{ paddingHorizontal: margin }}>
      {children}
    </View>
  );

  return (
    <View className="flex-1 bg-background">
      {body}
      {footer}
    </View>
  );
}

/**
 * The screen's one main button, at the bottom where the thumb is (3.3).
 * `aboveTabBar`: on a screen inside a tab, the tab bar already clears the
 * phone's home bar, so no extra room is added.
 */
export function BottomBar({
  children,
  aboveTabBar = false,
}: {
  children: React.ReactNode;
  aboveTabBar?: boolean;
}) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  return (
    <View
      className="border-t border-hairline border-border bg-background pt-3"
      style={{ paddingHorizontal: width < 360 ? 16 : 24, paddingBottom: aboveTabBar ? 12 : Math.max(insets.bottom, 12) }}>
      {children}
    </View>
  );
}
