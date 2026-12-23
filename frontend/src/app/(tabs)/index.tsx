import { router } from 'expo-router';
import { SearchX, User } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Alert, FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/components/AppText';
import { Chip } from '@/components/Chip';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState, LoadingState } from '@/components/QueryStates';
import { RecipeCard } from '@/components/RecipeCard';
import { SearchBar } from '@/components/SearchBar';
import { useAuth } from '@/context/AuthContext';
import { useDebouncedValue, useRecipes } from '@/hooks/queries';
import { colors, fonts, icon, macroShare, radius, space, TAB_BAR_HEIGHT } from '@/theme';
import type { Recipe } from '@/types';
import { callName } from '@/utils/format';

type Filter = 'all' | 'light' | 'protein' | 'mine';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { status, user, reloadUser } = useAuth();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const debounced = useDebouncedValue(search.trim());
  const query = useRecipes(debounced);

  const filters = useMemo(() => {
    const list: { key: Filter; label: string; test: (r: Recipe) => boolean }[] = [
      { key: 'all', label: 'Tất cả', test: () => true },
      { key: 'light', label: 'Dưới 300 kcal', test: (r) => r.calories < 300 },
      { key: 'protein', label: 'Nhiều đạm', test: (r) => macroShare(r.proteinG, r.carbsG, r.fatG).protein >= 0.3 },
    ];
    if (user) list.push({ key: 'mine', label: 'Món của bạn', test: (r) => r.userId === user.id });
    return list;
  }, [user]);

  const activeFilter = filters.find((f) => f.key === filter) ?? filters[0];
  const recipes = (query.data ?? []).filter(activeFilter.test);

  const openRecipe = (id: number) => {
    if (status !== 'signedIn') {
      Alert.alert('Đăng nhập để xem chi tiết', 'Bạn cần tài khoản để xem nguyên liệu, cách làm và lưu món yêu thích.', [
        { text: 'Để sau', style: 'cancel' },
        { text: 'Đăng nhập', onPress: () => router.push('/login') },
      ]);
      return;
    }
    router.push({ pathname: '/recipe/[id]', params: { id: String(id) } });
  };

  const header = (
    <View style={styles.header}>
      <View style={styles.greet}>
        <View style={styles.greetText}>
          <AppText variant="caption" color={colors.onBgSoft} numberOfLines={1}>
            {user ? `Chào ${callName(user.fullName)},` : status === 'signedIn' ? 'Xin chào,' : 'Chế độ khách'}
          </AppText>
          <AppText variant="title" color={colors.onBg}>
            Hôm nay nấu gì?
          </AppText>
        </View>
        <Pressable
          style={styles.avatar}
          onPress={() => router.navigate('/profile')}
          accessibilityLabel="Tài khoản"
        >
          {user ? (
            <AppText style={styles.avatarText}>{callName(user.fullName).charAt(0).toUpperCase()}</AppText>
          ) : (
            <User size={icon.md} color={colors.ink} strokeWidth={icon.stroke} />
          )}
        </Pressable>
      </View>

      <SearchBar value={search} onChangeText={setSearch} />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chips}
        style={styles.chipsScroll}
      >
        {filters.map((f) => (
          <Chip key={f.key} label={f.label} selected={activeFilter.key === f.key} onPress={() => setFilter(f.key)} />
        ))}
      </ScrollView>
    </View>
  );

  const empty = query.isPending ? (
    <LoadingState />
  ) : query.isError ? (
    <ErrorState error={query.error} onRetry={() => query.refetch()} />
  ) : (
    <EmptyState
      icon={<SearchX size={40} color={colors.onBgMuted} strokeWidth={1.5} />}
      title="Không có món nào khớp"
      message={
        debounced
          ? `Không tìm thấy món có tên “${debounced}”. Thử từ khóa ngắn hơn, ví dụ “bún”.`
          : activeFilter.key === 'mine'
            ? 'Bạn chưa đăng món nào. Vào tab Thêm món để đăng món đầu tiên.'
            : 'Bỏ bộ lọc để xem tất cả món.'
      }
    />
  );

  return (
    <FlatList
      data={recipes}
      keyExtractor={(r) => String(r.id)}
      renderItem={({ item }) => <RecipeCard recipe={item} onPress={() => openRecipe(item.id)} />}
      ListHeaderComponent={header}
      ListEmptyComponent={empty}
      ItemSeparatorComponent={() => <View style={{ height: space.lg }} />}
      refreshControl={
        <RefreshControl
          refreshing={query.isRefetching && !query.isPending}
          onRefresh={() => {
            void query.refetch();
            // Mở app lúc mất mạng thì chưa có hồ sơ — tiện tay tải lại luôn.
            if (status === 'signedIn' && !user) reloadUser().catch(() => {});
          }}
          tintColor={colors.onBg}
          progressViewOffset={insets.top}
        />
      }
      contentContainerStyle={[
        styles.list,
        { paddingTop: insets.top + space.lg, paddingBottom: TAB_BAR_HEIGHT + insets.bottom + space.xxl },
      ]}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      style={{ backgroundColor: colors.bg }}
    />
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: space.xl - 4 },
  header: { marginBottom: space.lg },
  greet: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: space.lg },
  greetText: { flex: 1, marginRight: space.md },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    backgroundColor: colors.turmeric,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontFamily: fonts.black, fontSize: 16 },
  chipsScroll: { marginTop: 14, marginHorizontal: -(space.xl - 4) },
  chips: { gap: space.sm, paddingHorizontal: space.xl - 4 },
});
