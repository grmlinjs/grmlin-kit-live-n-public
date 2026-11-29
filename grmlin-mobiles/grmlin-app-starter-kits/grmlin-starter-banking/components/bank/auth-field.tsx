import { EyeIcon, EyeOffIcon } from 'lucide-react-native';
import * as React from 'react';
import { Pressable, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Text } from '@/components/ui/text';

/** A labelled field with an error line; passwords get a show/hide eye. */
export function AuthField({
  id,
  label,
  error,
  password,
  hint,
  ...props
}: React.ComponentProps<typeof Input> & { id: string; label: string; error?: string | null; password?: boolean; hint?: React.ReactNode }) {
  const [shown, setShown] = React.useState(false);
  return (
    <View className="gap-group">
      <Label nativeID={id}>{label}</Label>
      <View>
        <Input
          aria-labelledby={id}
          secureTextEntry={password && !shown}
          autoCapitalize="none"
          className={error ? 'border-destructive pr-12' : password ? 'pr-12' : undefined}
          {...props}
        />
        {password ? (
          <Pressable
            onPress={() => setShown(!shown)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={shown ? 'Hide password' : 'Show password'}
            className="absolute bottom-0 right-3 top-0 justify-center">
            <Icon as={shown ? EyeOffIcon : EyeIcon} size={20} className="text-muted-foreground" />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <Text variant="callout" className="text-destructive">
          {error}
        </Text>
      ) : (
        hint ?? null
      )}
    </View>
  );
}
