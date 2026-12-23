import { Clock, Users } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { useAuth } from '@/context/AuthContext';
import { colors, fonts, icon, radius, space } from '@/theme';
import type { Recipe } from '@/types';
import { formatMinutes } from '@/utils/format';
import { AppText } from './AppText';
import { MacroBar } from './MacroBar';
import { PriceTag } from './PriceTag';
import { RecipeImage } from './RecipeImage';

interface Props {
  recipe: Recipe;
  onPress: () => void;
}

/**
 * Thẻ món: ảnh lớn 4:3 với "bảng giá" kcal, tên + thời gian + khẩu phần,
 * mép dưới là thanh tỉ lệ đạm / tinh bột / béo.
 */
export function RecipeCard({ recipe, onPress }: Props) {
  const { user } = useAuth();
  const totalTime = recipe.prepTime + recipe.cookTime;
  const mine = user !== null && recipe.userId === user.id;
  // Món hệ thống không cần ghi nguồn; món người dùng đăng thì ghi rõ của ai.
  const owner = mine ? 'Món của bạn' : recipe.isSystem ? null : recipe.authorName;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={`${recipe.title}, ${recipe.calories} kcal, ${formatMinutes(totalTime)}, ${recipe.servings} người${owner ? `, ${owner}` : ''}`}
    >
      <View style={styles.photo}>
        <RecipeImage uri={recipe.imageUrl} seed={recipe.id} style={StyleSheet.absoluteFill} iconSize={48} />
        <PriceTag calories={recipe.calories} style={styles.tag} />
        {owner ? (
          <View style={styles.owner}>
            <AppText variant="caption" color={mine ? colors.leaf : colors.ink} style={styles.ownerText} numberOfLines={1}>
              {owner}
            </AppText>
          </View>
        ) : null}
      </View>

      <View style={styles.body}>
        <AppText variant="heading" numberOfLines={2}>
          {recipe.title}
        </AppText>
        <View style={styles.meta}>
          <View style={styles.metaItem}>
            <Clock size={icon.sm} color={colors.inkSoft} strokeWidth={icon.stroke} />
            <AppText variant="caption" color={colors.inkSoft}>
              {formatMinutes(totalTime)}
            </AppText>
          </View>
          <View style={styles.metaItem}>
            <Users size={icon.sm} color={colors.inkSoft} strokeWidth={icon.stroke} />
            <AppText variant="caption" color={colors.inkSoft}>
              {recipe.servings} người
            </AppText>
          </View>
        </View>
      </View>

      {/* Mép dưới thẻ: năng lượng đến từ đạm / tinh bột / béo */}
      <MacroBar proteinG={recipe.proteinG} carbsG={recipe.carbsG} fatG={recipe.fatG} height={6} radius={0} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.card + 4,
    overflow: 'hidden',
  },
  pressed: { opacity: 0.92, transform: [{ scale: 0.985 }] },
  photo: { width: '100%', aspectRatio: 4 / 3 },
  tag: { position: 'absolute', top: space.md, right: space.md },
  owner: {
    position: 'absolute',
    left: space.md,
    bottom: space.md,
    maxWidth: '60%',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
  },
  ownerText: { fontFamily: fonts.semibold },
  body: { paddingHorizontal: space.lg, paddingTop: space.md, paddingBottom: space.md + 2, gap: space.xs },
  meta: { flexDirection: 'row', gap: space.lg },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
});
