/**
 * Điểm nhấn của app: kcal hiện như tấm bảng giá treo ở sạp chợ —
 * nền vàng nghệ, viền mực, lỗ xỏ dây, hơi nghiêng. "Giá" của một món là năng lượng của nó.
 * Chỉ dùng cho kcal; đừng dùng màu / hình này cho thứ khác.
 */
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, elevation, fonts } from '@/theme';
import { AppText } from './AppText';

interface Props {
  calories: number;
  size?: 'md' | 'lg';
  style?: StyleProp<ViewStyle>;
}

export function PriceTag({ calories, size = 'md', style }: Props) {
  const lg = size === 'lg';
  return (
    <View
      style={[styles.tag, lg && styles.tagLg, style]}
      accessible
      accessibilityLabel={`${calories} kcal mỗi phần`}
    >
      <View style={styles.hole} />
      <AppText style={[styles.number, lg && styles.numberLg]} maxFontSizeMultiplier={1.3}>
        {calories}
      </AppText>
      <AppText style={[styles.unit, lg && styles.unitLg]} maxFontSizeMultiplier={1.3}>
        kcal
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  tag: {
    minWidth: 66,
    alignItems: 'center',
    paddingTop: 14,
    paddingBottom: 6,
    paddingHorizontal: 10,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.ink,
    backgroundColor: colors.turmeric,
    transform: [{ rotate: '-4deg' }],
    ...elevation.floating,
  },
  tagLg: { minWidth: 84, paddingTop: 16, paddingBottom: 8, paddingHorizontal: 14, borderWidth: 2.5 },
  // Lỗ xỏ dây
  hole: {
    position: 'absolute',
    top: 4,
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: colors.ink,
    backgroundColor: colors.surface,
  },
  number: { fontFamily: fonts.black, fontSize: 24, lineHeight: 28, letterSpacing: -0.8, color: colors.ink },
  numberLg: { fontSize: 32, lineHeight: 36, letterSpacing: -1.2 },
  unit: { fontFamily: fonts.bold, fontSize: 11, lineHeight: 13, color: colors.ink, marginTop: -2 },
  unitLg: { fontSize: 13, lineHeight: 16 },
});
