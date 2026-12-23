import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/components/AppText';
import { SignInRequired } from '@/components/QueryStates';
import { emptyDraft, RecipeForm } from '@/components/RecipeForm';
import { useToast } from '@/components/Toast';
import { useAuth } from '@/context/AuthContext';
import { useSaveRecipe } from '@/hooks/queries';
import { colors, space, TAB_BAR_HEIGHT } from '@/theme';

export default function AddRecipeScreen() {
  const insets = useSafeAreaInsets();
  const { status } = useAuth();
  const save = useSaveRecipe();
  const toast = useToast();
  // Đổi key để làm trống form sau khi đăng thành công.
  const [formKey, setFormKey] = useState(0);

  const title = (
    <View style={styles.header}>
      <AppText variant="title" color={colors.onBg}>
        Thêm món
      </AppText>
      <AppText color={colors.onBgSoft}>Người đã đăng nhập đều xem được món bạn đăng, nhưng chỉ bạn sửa và xóa được. Ô có dấu * là bắt buộc.</AppText>
    </View>
  );

  if (status !== 'signedIn') {
    return (
      <View style={[styles.screen, { paddingTop: insets.top + space.lg }]}>
        <AppText variant="title" color={colors.onBg}>
        Thêm món
      </AppText>
        <SignInRequired message="Đăng nhập để đăng món của riêng bạn, kèm dinh dưỡng, nguyên liệu và cách làm." />
      </View>
    );
  }

  return (
    <RecipeForm
      key={formKey}
      initial={emptyDraft()}
      header={title}
      submitLabel="Đăng món"
      submittingLabel="Đang đăng…"
      paddingTop={insets.top + space.lg}
      paddingBottom={TAB_BAR_HEIGHT + insets.bottom + space.xxl}
      onSubmit={async (input) => {
        const recipe = await save.mutateAsync(input);
        setFormKey((k) => k + 1);
        router.push({ pathname: '/recipe/[id]', params: { id: String(recipe.id) } });
        toast('Đã đăng món.');
      }}
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: space.xl - 4 },
  header: { gap: space.xs },
});
