import { router } from 'expo-router';
import { Heart } from 'lucide-react-native';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState, LoadingState, SignInRequired } from '@/components/QueryStates';
import { RecipeCard } from '@/components/RecipeCard';
import { useAuth } from '@/context/AuthContext';
import { useFavoriteList } from '@/hooks/queries';
import { colors, space, TAB_BAR_HEIGHT } from '@/theme';

export default function FavoritesScreen() {
  const insets = useSafeAreaInsets();
  const { status } = useAuth();
  const query = useFavoriteList();
  const recipes = query.data ?? [];

  const empty =
    status !== 'signedIn' ? (
      <SignInRequired message="Đăng nhập để lưu món yêu thích và xem lại bất cứ lúc nào." />
    ) : query.isPending ? (
      <LoadingState />
    ) : query.isError ? (
      <ErrorState error={query.error} onRetry={() => query.refetch()} />
    ) : (
      <EmptyState
        icon={<Heart size={40} color={colors.onBgMuted} strokeWidth={1.5} />}
        title="Chưa lưu món nào"
        message="Bấm hình trái tim ở trang chi tiết món để lưu vào đây."
        action={<Button label="Xem danh sách món" kind="secondary" onPress={() => router.navigate('/')} />}
      />
    );

  return (
    <FlatList
      data={status === 'signedIn' ? recipes : []}
      keyExtractor={(r) => String(r.id)}
      renderItem={({ item }) => (
        <RecipeCard
          recipe={item}
          onPress={() => router.push({ pathname: '/recipe/[id]', params: { id: String(item.id) } })}
        />
      )}
      ListHeaderComponent={
        <View style={styles.header}>
          <AppText variant="title" color={colors.onBg}>
            Món yêu thích
          </AppText>
          {recipes.length ? (
            <AppText variant="caption" color={colors.onBgSoft}>
              {recipes.length} món đã lưu
            </AppText>
          ) : null}
        </View>
      }
      ListEmptyComponent={empty}
      ItemSeparatorComponent={() => <View style={{ height: space.lg }} />}
      refreshControl={
        status === 'signedIn' ? (
          <RefreshControl
            refreshing={query.isRefetching && !query.isPending}
            onRefresh={() => void query.refetch()}
            tintColor={colors.onBg}
            progressViewOffset={insets.top}
          />
        ) : undefined
      }
      contentContainerStyle={[
        styles.list,
        { paddingTop: insets.top + space.lg, paddingBottom: TAB_BAR_HEIGHT + insets.bottom + space.xxl },
      ]}
      style={{ backgroundColor: colors.bg }}
    />
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: space.xl - 4 },
  header: { marginBottom: space.lg, gap: 2 },
});
