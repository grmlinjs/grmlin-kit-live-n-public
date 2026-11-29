import { Platform } from 'react-native';
import Markdown from 'react-native-markdown-display';

import { FONTS } from '@/lib/theme';
import { useColorScheme } from '@/lib/useColorScheme';

// The assistant's replies: lists, bold, quotes and code in Grmlin's type
// (theme-base.md 2.3). Body size, 24 line height, so long answers read easily.
const BODY = Platform.select({ ios: 17, default: 16 });
const MONO = Platform.select({ ios: 'Menlo', default: 'monospace' });

export function ChatMarkdown({ children }: { children: string }) {
  const { colors } = useColorScheme();
  return (
    <Markdown
      style={{
        body: { color: colors.foreground, fontFamily: FONTS.regular, fontSize: BODY, lineHeight: 24 },
        paragraph: { marginTop: 0, marginBottom: 12 },
        strong: { fontFamily: FONTS.semibold, fontWeight: 'normal' },
        em: { fontStyle: 'italic' },
        heading1: { fontFamily: FONTS.display, fontSize: 22, lineHeight: 28, marginBottom: 8 },
        heading2: { fontFamily: FONTS.semibold, fontSize: 18, lineHeight: 24, marginBottom: 8 },
        heading3: { fontFamily: FONTS.semibold, fontSize: BODY, marginBottom: 6 },
        bullet_list: { marginBottom: 12 },
        ordered_list: { marginBottom: 12 },
        list_item: { marginBottom: 4 },
        blockquote: {
          backgroundColor: colors.muted,
          borderLeftColor: colors.primary,
          borderLeftWidth: 3,
          paddingHorizontal: 12,
          paddingVertical: 8,
          marginBottom: 12,
          borderRadius: 8,
        },
        code_inline: {
          fontFamily: MONO,
          fontSize: 15,
          backgroundColor: colors.muted,
          color: colors.foreground,
          borderRadius: 6,
          paddingHorizontal: 4,
        },
        fence: {
          fontFamily: MONO,
          fontSize: 14,
          lineHeight: 20,
          backgroundColor: colors.muted,
          color: colors.foreground,
          borderColor: colors.border,
          borderRadius: 12,
          padding: 12,
          marginBottom: 12,
        },
        link: { color: colors.brandText, textDecorationLine: 'underline' },
        hr: { backgroundColor: colors.border, marginVertical: 12 },
      }}>
      {children}
    </Markdown>
  );
}
