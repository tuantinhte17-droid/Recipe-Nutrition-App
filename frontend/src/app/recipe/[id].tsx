import { router, useLocalSearchParams } from 'expo-router';
import { ChevronLeft, Heart, Pencil, SearchX } from 'lucide-react-native';
import { useRef } from 'react';
import { Alert, Animated, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { errorMessage, statusOf } from '@/api/client';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { NutritionLabel } from '@/components/NutritionLabel';
import { PriceTag } from '@/components/PriceTag';
import { ErrorState, LoadingState, SignInRequired } from '@/components/QueryStates';
import { RecipeImage } from '@/components/RecipeImage';
import { useToast } from '@/components/Toast';
import { useAuth } from '@/context/AuthContext';
import { useDeleteRecipe, useRecipe, useToggleFavorite } from '@/hooks/queries';
import { colors, elevation, icon, radius, space } from '@/theme';
import { formatMinutes, formatQuantity } from '@/utils/format';

const HERO_HEIGHT = 340;
/** Phần bảng nội dung đè lên mép dưới ảnh. */
const SHEET_OVERLAP = 24;

export default function RecipeDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const recipeId = Number(id);
  const { status } = useAuth();
  const query = useRecipe(recipeId);
  const toggleFavorite = useToggleFavorite(recipeId);
  const deleteRecipe = useDeleteRecipe(recipeId);
  const toast = useToast();
  const scrollY = useRef(new Animated.Value(0)).current;

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));
  const recipe = query.data;

  const openEdit = () => router.push({ pathname: '/recipe/edit/[id]', params: { id: String(recipeId) } });

  const confirmDelete = () => {
    if (!recipe) return;
    Alert.alert('Xóa món này?', `“${recipe.title}” sẽ bị xóa hẳn, kể cả khỏi danh sách yêu thích. Không hoàn tác được.`, [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Xóa',
        style: 'destructive',
        onPress: () =>
          deleteRecipe.mutate(undefined, {
            onSuccess: () => {
              goBack();
              toast('Đã xóa món.');
            },
            onError: (e) => Alert.alert('Không xóa được món', errorMessage(e)),
          }),
      },
    ]);
  };

  if (!recipe) {
    let body;
    if (status !== 'signedIn') {
      body = <SignInRequired message="Đăng nhập để xem nguyên liệu và cách làm món này." />;
    } else if (query.isPending) {
      body = <LoadingState />;
    } else if (statusOf(query.error) === 404) {
      body = (
        <EmptyState
          icon={<SearchX size={40} color={colors.onBgMuted} strokeWidth={1.5} />}
          title="Không tìm thấy món này"
          message="Món có thể đã bị xóa. Quay lại danh sách để chọn món khác."
          action={<Button label="Về danh sách món" onPress={goBack} />}
        />
      );
    } else {
      body = <ErrorState error={query.error} onRetry={() => query.refetch()} />;
    }
    return (
      <View style={[styles.screen, { paddingTop: insets.top + space.sm, paddingHorizontal: space.xl - 4 }]}>
        <Pressable onPress={goBack} style={styles.roundBtn} accessibilityLabel="Quay lại" hitSlop={8}>
          <ChevronLeft size={icon.lg} color={colors.ink} strokeWidth={icon.stroke} />
        </Pressable>
        {body}
      </View>
    );
  }

  const fav = recipe.isFavorite;

  return (
    <View style={styles.screen}>
      <Animated.ScrollView
        contentContainerStyle={styles.scrollContent}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true })}
        scrollEventThrottle={16}
      >
        {/* Kéo xuống: ảnh giãn ra (iOS). Cuộn lên: ảnh trôi chậm hơn nội dung. */}
        <Animated.View
          style={[
            styles.hero,
            {
              transform: [
                {
                  translateY: scrollY.interpolate({
                    inputRange: [-HERO_HEIGHT, 0, HERO_HEIGHT],
                    outputRange: [-HERO_HEIGHT / 2, 0, HERO_HEIGHT * 0.4],
                    extrapolateRight: 'clamp',
                  }),
                },
                {
                  scale: scrollY.interpolate({
                    inputRange: [-HERO_HEIGHT, 0, 1],
                    outputRange: [2, 1, 1],
                    extrapolateRight: 'clamp',
                  }),
                },
              ],
            },
          ]}
        >
          <RecipeImage uri={recipe.imageUrl} seed={recipe.id} style={StyleSheet.absoluteFill} iconSize={72} />
          <PriceTag calories={recipe.calories} size="lg" style={styles.heroTag} />
        </Animated.View>

        <View style={[styles.sheet, { paddingBottom: insets.bottom + space.xxxl }]}>
          <AppText variant="display">{recipe.title}</AppText>
          {recipe.description ? (
            <AppText color={colors.inkSoft} style={styles.description}>
              {recipe.description}
            </AppText>
          ) : null}
          <AppText variant="caption" color={colors.inkMuted} style={styles.author}>
            {recipe.isOwner ? 'Món của bạn' : recipe.isSystem ? 'Món có sẵn trong app' : `Đăng bởi ${recipe.authorName}`}
          </AppText>

          <View style={styles.facts}>
            <Fact label="Chuẩn bị" value={formatMinutes(recipe.prepTime)} />
            <Fact label="Nấu" value={recipe.cookTime ? formatMinutes(recipe.cookTime) : 'Không cần'} />
            <Fact label="Khẩu phần" value={`${recipe.servings} người`} />
          </View>

          <NutritionLabel
            calories={recipe.calories}
            proteinG={recipe.proteinG}
            carbsG={recipe.carbsG}
            fatG={recipe.fatG}
          />

          <AppText variant="heading" style={styles.sectionTitle}>
            Nguyên liệu
          </AppText>
          {recipe.ingredients.map((ing, i) => (
            <View key={ing.id} style={[styles.ingRow, i > 0 && styles.divider]}>
              <AppText style={styles.ingName}>{ing.name}</AppText>
              <AppText variant="bodyStrong">{formatQuantity(ing.quantity, ing.unit)}</AppText>
            </View>
          ))}

          <AppText variant="heading" style={styles.sectionTitle}>
            Cách làm
          </AppText>
          {recipe.instructions.map((step) => (
            <View key={step.stepNumber} style={styles.step}>
              <View style={styles.stepNum}>
                <AppText variant="caption" style={styles.stepNumText}>
                  {step.stepNumber}
                </AppText>
              </View>
              <AppText style={styles.stepText}>{step.description}</AppText>
            </View>
          ))}

          {recipe.isOwner ? (
            <View style={styles.ownerActions}>
              <Button label="Sửa món" kind="secondary" onPress={openEdit} />
              <Button
                label={deleteRecipe.isPending ? 'Đang xóa…' : 'Xóa món'}
                kind="danger"
                onPress={confirmDelete}
                disabled={deleteRecipe.isPending}
              />
            </View>
          ) : null}
        </View>
      </Animated.ScrollView>

      {/* Nút nổi trên ảnh */}
      <View style={[styles.topBar, { top: insets.top + space.sm }]} pointerEvents="box-none">
        <Pressable onPress={goBack} style={styles.roundBtn} accessibilityLabel="Quay lại" hitSlop={8}>
          <ChevronLeft size={icon.lg} color={colors.ink} strokeWidth={icon.stroke} />
        </Pressable>
        <View style={styles.topRight}>
          {recipe.isOwner ? (
            <Pressable onPress={openEdit} style={styles.roundBtn} accessibilityLabel="Sửa món" hitSlop={8}>
              <Pencil size={icon.md} color={colors.ink} strokeWidth={icon.stroke} />
            </Pressable>
          ) : null}
          <Pressable
            onPress={() => toggleFavorite.mutate(!fav)}
            style={styles.roundBtn}
            accessibilityLabel={fav ? 'Bỏ khỏi yêu thích' : 'Thêm vào yêu thích'}
            accessibilityState={{ selected: fav }}
            hitSlop={8}
          >
            <Heart
              size={icon.md}
              color={fav ? colors.chili : colors.ink}
              fill={fav ? colors.chili : 'transparent'}
              strokeWidth={icon.stroke}
            />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.fact}>
      <AppText variant="caption" color={colors.inkSoft}>
        {label}
      </AppText>
      <AppText variant="bodyStrong">{value}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  scrollContent: { flexGrow: 1 },
  hero: { width: '100%', height: HERO_HEIGHT },
  heroTag: { position: 'absolute', right: space.xl - 4, bottom: SHEET_OVERLAP + space.lg },
  sheet: {
    flexGrow: 1,
    marginTop: -SHEET_OVERLAP,
    // Tấm "giấy" sáng để đọc công thức dài; nền lá chuối chỉ lộ quanh ảnh.
    backgroundColor: colors.paper,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    paddingHorizontal: space.xl - 4,
    paddingTop: space.xl,
  },
  description: { marginTop: space.sm },
  author: { marginTop: space.sm },
  facts: { flexDirection: 'row', gap: space.xl, marginTop: space.lg, marginBottom: space.xl },
  fact: { gap: 2 },
  sectionTitle: { marginTop: space.xxl, marginBottom: space.sm },
  ingRow: { flexDirection: 'row', justifyContent: 'space-between', gap: space.lg, paddingVertical: 10 },
  ingName: { flex: 1 },
  divider: { borderTopWidth: 1, borderTopColor: colors.line },
  step: { flexDirection: 'row', gap: space.md, paddingVertical: space.sm },
  stepNum: {
    width: 28,
    height: 28,
    borderRadius: radius.pill,
    backgroundColor: colors.turmeric,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -2,
  },
  stepNumText: { fontFamily: 'BeVietnamPro_800ExtraBold', color: colors.ink },
  stepText: { flex: 1 },
  ownerActions: { marginTop: space.xxl, gap: space.sm },
  topRight: { flexDirection: 'row', gap: space.sm },
  topBar: {
    position: 'absolute',
    left: space.xl - 4,
    right: space.xl - 4,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  roundBtn: {
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...elevation.floating,
  },
});
