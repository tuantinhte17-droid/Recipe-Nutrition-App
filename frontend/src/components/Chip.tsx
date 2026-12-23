import { Pressable, StyleSheet } from 'react-native';
import { colors, radius } from '@/theme';
import { AppText } from './AppText';

interface Props {
  label: string;
  selected: boolean;
  onPress: () => void;
}

export function Chip({ label, selected, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.chip, selected && styles.selected]}
      accessibilityRole="button"
      accessibilityState={{ selected }}
    >
      <AppText variant="caption" color={selected ? colors.ink : colors.onBg} style={styles.label}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.onBgLine,
    backgroundColor: 'transparent',
  },
  // Chip đang chọn: "giấy" sáng nổi trên nền lá chuối.
  selected: { backgroundColor: colors.onBg, borderColor: colors.onBg },
  label: { fontFamily: 'BeVietnamPro_600SemiBold' },
});
