/** Lấy dữ liệu bằng TanStack Query: tự cache, loading, retry, kéo để làm mới. */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { favoritesApi, recipesApi } from '@/api/endpoints';
import { useAuth } from '@/context/AuthContext';
import type { RecipeDetail, RecipeInput } from '@/types';

export const keys = {
  recipes: (search: string, signedIn: boolean) => ['recipes', { search, signedIn }] as const,
  recipe: (id: number) => ['recipe', id] as const,
  favorites: ['favorites'] as const,
};

export function useRecipes(search: string) {
  const { status } = useAuth();
  const signedIn = status === 'signedIn';
  return useQuery({
    queryKey: keys.recipes(search, signedIn),
    queryFn: () => recipesApi.list(search || undefined),
    enabled: status !== 'loading',
    placeholderData: (prev) => prev, // giữ danh sách cũ trong lúc gõ tìm kiếm
  });
}

export function useRecipe(id: number) {
  const { status } = useAuth();
  return useQuery({
    queryKey: keys.recipe(id),
    queryFn: () => recipesApi.get(id),
    enabled: status === 'signedIn' && Number.isInteger(id) && id > 0,
  });
}

export function useFavoriteList() {
  const { status } = useAuth();
  return useQuery({
    queryKey: keys.favorites,
    queryFn: favoritesApi.list,
    enabled: status === 'signedIn',
  });
}

/** Bấm tim: đổi icon ngay (cập nhật lạc quan), lỗi thì hoàn tác. */
export function useToggleFavorite(id: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (next: boolean) => (next ? favoritesApi.add(id) : favoritesApi.remove(id)),
    onMutate: async (next) => {
      await queryClient.cancelQueries({ queryKey: keys.recipe(id) });
      const previous = queryClient.getQueryData<RecipeDetail>(keys.recipe(id));
      if (previous) queryClient.setQueryData<RecipeDetail>(keys.recipe(id), { ...previous, isFavorite: next });
      return { previous };
    },
    onError: (_error, _next, context) => {
      if (context?.previous) queryClient.setQueryData(keys.recipe(id), context.previous);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: keys.favorites }),
  });
}

/** Thêm món (không có id) hoặc sửa món (có id). Server trả chi tiết món → đưa thẳng vào cache. */
export function useSaveRecipe(id?: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: RecipeInput) => (id ? recipesApi.update(id, body) : recipesApi.create(body)),
    onSuccess: (recipe) => {
      queryClient.setQueryData(keys.recipe(recipe.id), recipe);
      void queryClient.invalidateQueries({ queryKey: ['recipes'] });
      // Tên, ảnh, kcal... hiện cả ở tab Yêu thích.
      void queryClient.invalidateQueries({ queryKey: keys.favorites });
    },
  });
}

export function useDeleteRecipe(id: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => recipesApi.remove(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['recipes'] });
      void queryClient.invalidateQueries({ queryKey: keys.favorites });
      // Không xóa cache chi tiết ngay: màn chi tiết còn đang mở sẽ gọi lại API và nhận 404.
      void queryClient.invalidateQueries({ queryKey: keys.recipe(id), refetchType: 'none' });
    },
  });
}

/** Trì hoãn giá trị (dùng cho ô tìm kiếm để không gọi API mỗi lần gõ một chữ). */
export function useDebouncedValue<T>(value: T, delayMs = 350): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(t);
  }, [value, delayMs]);
  return debounced;
}
