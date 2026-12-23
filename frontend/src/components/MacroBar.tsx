import { StyleSheet, View } from 'react-native';
import { colors, macroShare } from '@/theme';

interface Props {
  proteinG: number;
  carbsG: number;
  fatG: number;
  height?: number;
  gap?: number;
  radius?: number;
}

/** Thanh tỉ lệ năng lượng đến từ đạm / tinh bột / béo. */
export function MacroBar({ proteinG, carbsG, fatG, height = 6, gap = 0, radius = 999 }: Props) {
  const s = macroShare(proteinG, carbsG, fatG);
  return (
    <View
      style={[styles.bar, { height, gap, borderRadius: radius }]}
      accessibilityLabel={`Đạm ${Math.round(s.protein * 100)}%, tinh bột ${Math.round(s.carbs * 100)}%, chất béo ${Math.round(s.fat * 100)}%`}
    >
      <View style={{ flex: s.protein, backgroundColor: colors.protein }} />
      <View style={{ flex: s.carbs, backgroundColor: colors.carbs }} />
      <View style={{ flex: s.fat, backgroundColor: colors.fat }} />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', overflow: 'hidden', width: '100%' },
});
