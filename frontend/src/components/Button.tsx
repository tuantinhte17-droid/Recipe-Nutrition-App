import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { colors, radius, space } from '@/theme';
import { AppText } from './AppText';

type Kind = 'primary' | 'secondary' | 'danger';

interface Props {
  label: string;
  onPress: () => void;
  kind?: Kind;
  style?: StyleProp<ViewStyle>;
  disabled?: boolean;
}

export function Button({ label, onPress, kind = 'primary', style, disabled = false }: Props) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      style={({ pressed }) => [styles.base, styles[kind], (pressed || disabled) && styles.pressed, style]}
    >
      <AppText variant="bodyStrong" color={kind === 'danger' ? colors.chili : colors.ink} style={styles.label}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.input,
    paddingVertical: 14,
    paddingHorizontal: space.xl,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  primary: { backgroundColor: colors.turmeric },
  secondary: { backgroundColor: colors.surface, borderColor: colors.ink },
  // Nền trắng để chữ đỏ ớt đọc được cả trên nền lá chuối lẫn trên giấy.
  danger: { backgroundColor: colors.surface, borderColor: colors.chili },
  pressed: { opacity: 0.8 },
  label: { fontFamily: 'BeVietnamPro_700Bold' },
});
