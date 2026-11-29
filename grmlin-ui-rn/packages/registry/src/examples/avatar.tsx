import { Avatar, AvatarFallback, AvatarImage } from '@/registry/nativewind/components/ui/avatar';
import { Text } from '@/registry/nativewind/components/ui/text';
import { View } from 'react-native';

export function AvatarPreview() {
  return (
    <View className="flex-row flex-wrap gap-12">
      <Avatar
        alt="@kofi"
        className="border-background web:border-0 web:ring-2 web:ring-background border-2">
        <AvatarImage source={{ uri: 'https://react-native.grmlin.org/avatars/kofi.webp' }} />
        <AvatarFallback>
          <Text>KM</Text>
        </AvatarFallback>
      </Avatar>
      <Avatar
        alt="@shadcn"
        className="border-background web:border-0 web:ring-2 web:ring-background rounded-lg border-2">
        <AvatarImage source={{ uri: 'https://react-native.grmlin.org/avatars/lena.webp' }} />
        <AvatarFallback>
          <Text>LO</Text>
        </AvatarFallback>
      </Avatar>
      <View className="flex-row">
        <Avatar
          alt="@kofi"
          className="border-background web:border-0 web:ring-2 web:ring-background -mr-2 border-2">
          <AvatarImage source={{ uri: 'https://react-native.grmlin.org/avatars/kofi.webp' }} />
          <AvatarFallback>
            <Text>KM</Text>
          </AvatarFallback>
        </Avatar>
        <Avatar
          alt="@leerob"
          className="border-background web:border-0 web:ring-2 web:ring-background -mr-2 border-2">
          <AvatarImage source={{ uri: 'https://react-native.grmlin.org/avatars/victor.webp' }} />
          <AvatarFallback>
            <Text>VH</Text>
          </AvatarFallback>
        </Avatar>
        <Avatar
          alt="@evilrabbit"
          className="border-background web:border-0 web:ring-2 web:ring-background -mr-2 border-2">
          <AvatarImage source={{ uri: 'https://react-native.grmlin.org/avatars/maya.webp' }} />
          <AvatarFallback>
            <Text>MC</Text>
          </AvatarFallback>
        </Avatar>
      </View>
    </View>
  );
}
