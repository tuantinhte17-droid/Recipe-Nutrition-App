import type { Recipe } from './recipe.entity.js';

const SYSTEM_AUTHOR = 'Hệ thống';

/** Một món trong danh sách (GET /recipes, GET /favorites). */
export interface RecipeSummary {
  id: number;
  title: string;
  description: string;
  imageUrl: string | null;
  prepTime: number;
  cookTime: number;
  servings: number;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  userId: number | null;
  authorName: string;
  isSystem: boolean;
}

export interface RecipeDetail extends RecipeSummary {
  ingredients: { id: number; name: string; quantity: number | null; unit: string | null }[];
  instructions: { id: number; stepNumber: number; description: string }[];
  isOwner: boolean;
  isFavorite: boolean;
}

export function toSummary(r: Recipe): RecipeSummary {
  return {
    id: r.id,
    title: r.title,
    description: r.description?.trim() ?? '',
    imageUrl: r.imageUrl?.trim() || null,
    prepTime: r.prepTime,
    cookTime: r.cookTime,
    servings: r.servings,
    calories: r.calories,
    proteinG: r.proteinG,
    carbsG: r.carbsG,
    fatG: r.fatG,
    userId: r.userId,
    authorName: r.user?.fullName ?? SYSTEM_AUTHOR,
    isSystem: r.userId === null,
  };
}

export function toDetail(r: Recipe, viewerId: number, isFavorite: boolean): RecipeDetail {
  return {
    ...toSummary(r),
    ingredients: (r.ingredients ?? []).map(({ id, name, quantity, unit }) => ({ id, name, quantity, unit })),
    instructions: (r.instructions ?? []).map(({ id, stepNumber, description }) => ({ id, stepNumber, description })),
    isOwner: r.userId !== null && r.userId === viewerId,
    isFavorite,
  };
}
