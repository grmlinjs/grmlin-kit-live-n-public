import FontAwesome from '@expo/vector-icons/FontAwesome';
import { ColorValue, StyleSheet } from 'react-native';

export const TabBarIcon = ({
  color,
  ...props
}: {
  name: React.ComponentProps<typeof FontAwesome>['name'];
  color: ColorValue;
}) => {
  // React Navigation always passes a colour string here; its type also allows
  // null and numbers, which the icon's type doesn't.
  return <FontAwesome size={28} style={styles.tabBarIcon} color={color as string} {...props} />;
};

export const styles = StyleSheet.create({
  tabBarIcon: {
    marginBottom: -3,
  },
});
