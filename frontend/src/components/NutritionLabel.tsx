import { StyleSheet, View } from 'react-native';
import { colors, macroShare, radius, space } from '@/theme';
import { AppText } from './AppText';
import { MacroBar } from './MacroBar';

interface Props {
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
}

/** Điểm nhấn của app: nhãn dinh dưỡng viền mực đậm. */
export function NutritionLabel({ calories, proteinG, carbsG, fatG }: Props) {
  const s = macroShare(proteinG, carbsG, fatG);
  const rows = [
    { label: 'Đạm', grams: proteinG, share: s.protein, color: colors.protein },
    { label: 'Tinh bột', grams: carbsG, share: s.carbs, color: colors.carbs },
    { label: 'Chất béo', grams: fatG, share: s.fat, color: colors.fat },
  ];

  return (
    <View style={styles.box}>
      <View style={styles.top}>
        <AppText variant="caption">Dinh dưỡng mỗi phần</AppText>
        <View style={styles.kcalWrap}>
          <AppText style={styles.kcal}>{calories}</AppText>
          <AppText variant="bodyStrong" style={styles.kcalUnit}>
            kcal
          </AppText>
        </View>
      </View>

      <View style={styles.barWrap}>
        <MacroBar proteinG={proteinG} carbsG={carbsG} fatG={fatG} height={14} gap={2} radius={4} />
      </View>

      {rows.map((r, i) => (
        <View key={r.label} style={[styles.row, i > 0 && styles.rowDivider]}>
          <View style={styles.rowLeft}>
            <View style={[styles.dot, { backgroundColor: r.color }]} />
            <AppText>{r.label}</AppText>
          </View>
          <View style={styles.rowRight}>
            <AppText variant="bodyStrong" style={styles.grams}>
              {formatGrams(r.grams)} g
            </AppText>
            <AppText variant="caption" color={colors.inkMuted} style={styles.pct}>
              {Math.round(r.share * 100)}%
            </AppText>
          </View>
        </View>
      ))}
    </View>
  );
}

function formatGrams(g: number) {
  return Number.isInteger(g) ? String(g) : g.toFixed(1).replace('.', ',');
}

const styles = StyleSheet.create({
  box: {
    backgroundColor: colors.surface,
    borderWidth: 2.5,
    borderColor: colors.ink,
    borderRadius: radius.image,
    paddingHorizontal: space.lg,
    paddingVertical: space.md + 2,
  },
  top: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    borderBottomWidth: 6,
    borderBottomColor: colors.ink,
    paddingBottom: space.sm,
  },
  kcalWrap: { flexDirection: 'row', alignItems: 'baseline' },
  kcal: { fontFamily: 'BeVietnamPro_800ExtraBold', fontSize: 44, lineHeight: 50, letterSpacing: -1.5 },
  kcalUnit: { marginLeft: 4 },
  barWrap: { marginTop: space.md, marginBottom: space.sm + 2 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 7 },
  rowDivider: { borderTopWidth: 1, borderTopColor: colors.line },
  rowLeft: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  rowRight: { flexDirection: 'row', alignItems: 'center', gap: space.sm + 2 },
  dot: { width: 10, height: 10, borderRadius: 3 },
  grams: { fontFamily: 'BeVietnamPro_800ExtraBold' },
  pct: { width: 40, textAlign: 'right' },
});
