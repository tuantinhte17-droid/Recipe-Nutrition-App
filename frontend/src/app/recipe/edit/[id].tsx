import { router, useLocalSearchParams, usePreventRemove } from 'expo-router';
import { ChevronLeft, Lock, SearchX } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { statusOf } from '@/api/client';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState, LoadingState, SignInRequired } from '@/components/QueryStates';
import { draftFromRecipe, RecipeForm } from '@/components/RecipeForm';
import { useToast } from '@/components/Toast';
import { useAuth } from '@/context/AuthContext';
import { useRecipe, useSaveRecipe } from '@/hooks/queries';
import { colors, elevation, icon, radius, space } from '@/theme';

export default function EditRecipeScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const recipeId = Number(id);
  const insets = useSafeAreaInsets();
  const { status } = useAuth();
  const query = useRecipe(recipeId);
  const save = useSaveRecipe(recipeId);
  const toast = useToast();
  const recipe = query.data;
  const [dirty, setDirty] = useState(false);

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

  // Đã sửa mà chưa lưu → hỏi trước khi rời màn hình (nút quay lại, nút Back Android, vuốt trên iOS).
  const disablePrevention = usePreventRemove(dirty, ({ repeat }) => {
    Alert.alert('Bỏ thay đổi?', 'Những gì bạn vừa sửa chưa được lưu.', [
      { text: 'Sửa tiếp', style: 'cancel' },
      {
        text: 'Bỏ thay đổi',
        style: 'destructive',
        onPress: () => {
          setDirty(false);
          repeat();
        },
      },
    ]);
  });

  const backButton = (
    <Pressable onPress={goBack} style={styles.roundBtn} accessibilityLabel="Quay lại" hitSlop={8}>
      <ChevronLeft size={icon.lg} color={colors.ink} strokeWidth={icon.stroke} />
    </Pressable>
  );

  if (!recipe || !recipe.isOwner) {
    let body;
    if (status !== 'signedIn') {
      body = <SignInRequired message="Đăng nhập để sửa món của bạn." />;
    } else if (recipe) {
      body = (
        <EmptyState
          icon={<Lock size={40} color={colors.onBgMuted} strokeWidth={1.5} />}
          title="Không sửa được món này"
          message="Bạn chỉ sửa được món do chính mình đăng. Món có sẵn trong app thì không sửa được."
          action={<Button label="Quay lại" kind="secondary" onPress={goBack} />}
        />
      );
    } else if (query.isPending) {
      body = <LoadingState />;
    } else if (statusOf(query.error) === 404) {
      body = (
        <EmptyState
          icon={<SearchX size={40} color={colors.onBgMuted} strokeWidth={1.5} />}
          title="Không tìm thấy món này"
          message="Món có thể đã bị xóa."
          action={<Button label="Quay lại" onPress={goBack} />}
        />
      );
    } else {
      body = <ErrorState error={query.error} onRetry={() => query.refetch()} />;
    }
    return (
      <View style={[styles.screen, { paddingTop: insets.top + space.sm, paddingHorizontal: space.xl - 4 }]}>
        {backButton}
        {body}
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <RecipeForm
        initial={draftFromRecipe(recipe)}
        header={
          <View style={styles.header}>
            {backButton}
            <AppText variant="title" color={colors.onBg} style={styles.title} numberOfLines={2}>
              Sửa món
            </AppText>
          </View>
        }
        submitLabel="Lưu thay đổi"
        submittingLabel="Đang lưu…"
        paddingTop={insets.top + space.sm}
        paddingBottom={insets.bottom + space.xxxl}
        onDirtyChange={setDirty}
        onSubmit={async (input) => {
          await save.mutateAsync(input);
          // Đã lưu: rời màn hình không cần hỏi nữa.
          setDirty(false);
          disablePrevention();
          goBack();
          toast('Đã lưu thay đổi.');
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  header: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  title: { flex: 1 },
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
