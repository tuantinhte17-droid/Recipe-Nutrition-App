/** Các hàm gọi API NestJS. Đường dẫn xem backend/README.md. */
import type { AuthResult, Recipe, RecipeDetail, RecipeInput, User } from '@/types';
import { api } from './client';

// ---- Xác thực & hồ sơ ----
export const authApi = {
  login: (body: { email: string; password: string }) =>
    api.post<AuthResult>('/auth/login', body).then((r) => r.data),
  register: (body: { fullName: string; email: string; password: string }) =>
    api.post<AuthResult>('/auth/register', body).then((r) => r.data),
  me: () => api.get<User>('/users/me').then((r) => r.data),
  updateMe: (body: { fullName?: string; email?: string }) =>
    api.put<User>('/users/me', body).then((r) => r.data),
};

// ---- Món ăn ----
export const recipesApi = {
  list: (search?: string) =>
    api.get<Recipe[]>('/recipes', { params: search ? { search } : undefined }).then((r) => r.data),
  get: (id: number) => api.get<RecipeDetail>(`/recipes/${id}`).then((r) => r.data),
  /** → 201, trả chi tiết món vừa tạo */
  create: (body: RecipeInput) => api.post<RecipeDetail>('/recipes', body).then((r) => r.data),
  /** Chỉ chủ món; món hệ thống → 403 */
  update: (id: number, body: RecipeInput) => api.put<RecipeDetail>(`/recipes/${id}`, body).then((r) => r.data),
  /** → 204, chỉ chủ món */
  remove: (id: number) => api.delete(`/recipes/${id}`).then(() => undefined),
};

// ---- Yêu thích ----
export const favoritesApi = {
  list: () => api.get<Recipe[]>('/favorites').then((r) => r.data),
  add: (recipeId: number) => api.post(`/favorites/${recipeId}`).then(() => undefined),
  remove: (recipeId: number) => api.delete(`/favorites/${recipeId}`).then(() => undefined),
};
