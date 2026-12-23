// Kiểu dữ liệu khớp đúng với JSON mà backend NestJS trả về (backend/src/recipes/recipe.mapper.ts).

export interface User {
  id: number;
  fullName: string;
  email: string;
  createdAt?: string;
}

/** POST /auth/login, POST /auth/register */
export interface AuthResult {
  accessToken: string;
  expiresIn: number;
  user: User;
}

export interface Ingredient {
  id: number;
  name: string;
  quantity: number | null;
  unit: string | null;
}

export interface Instruction {
  id: number;
  stepNumber: number;
  description: string;
}

/** Một món trong danh sách — GET /recipes, GET /favorites */
export interface Recipe {
  id: number;
  title: string;
  description: string;
  imageUrl: string | null;
  prepTime: number; // phút
  cookTime: number; // phút
  servings: number;
  calories: number; // kcal mỗi phần
  proteinG: number;
  carbsG: number;
  fatG: number;
  userId: number | null;
  authorName: string;
  /** Món hệ thống (user_id IS NULL) — không sửa/xóa được */
  isSystem: boolean;
}

/** Chi tiết món — GET /recipes/:id */
export interface RecipeDetail extends Recipe {
  ingredients: Ingredient[];
  instructions: Instruction[];
  isOwner: boolean;
  isFavorite: boolean;
}

/**
 * Body gửi lên POST /recipes và PUT /recipes/:id (PUT thay toàn bộ món).
 * Khớp backend/src/recipes/recipes.schemas.ts. Số thứ tự bước do server tự đánh 1..n.
 */
export interface RecipeInput {
  title: string;
  description: string | null;
  imageUrl: string | null;
  prepTime: number;
  cookTime: number;
  servings: number;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  ingredients: { name: string; quantity: number | null; unit: string | null }[];
  instructions: { description: string }[];
}
