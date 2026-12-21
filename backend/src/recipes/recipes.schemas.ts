import { z } from 'zod';

const minutes = z.number().int('Phải là số nguyên').min(0, 'Không được âm').max(10_000);
/** DECIMAL(6,1): làm tròn 1 chữ số thập phân. */
const grams = z
  .number()
  .min(0, 'Không được âm')
  .max(9_999.9)
  .transform((v) => Math.round(v * 10) / 10);

const ingredientSchema = z.object({
  name: z.string().trim().min(1, 'Tên nguyên liệu không được để trống').max(150),
  // NULL được phép, ví dụ "chút muối".
  quantity: z
    .number()
    .min(0, 'Không được âm')
    .max(999_999.99)
    .nullish()
    .transform((v) => v ?? null),
  unit: z
    .string()
    .trim()
    .max(30)
    .nullish()
    .transform((v) => v || null),
});

const instructionSchema = z.object({
  description: z.string().trim().min(1, 'Nội dung bước không được để trống').max(2_000),
});

/**
 * Body cho POST /recipes và PUT /recipes/:id (PUT thay toàn bộ món).
 * Số bước do server đánh lại 1..n theo thứ tự trong mảng.
 */
export const recipeBodySchema = z.object({
  title: z.string().trim().min(1, 'Tên món không được để trống').max(150, 'Tên món tối đa 150 ký tự'),
  description: z
    .string()
    .trim()
    .max(5_000)
    .nullish()
    .transform((v) => v || null),
  imageUrl: z
    .union([z.literal(''), z.url({ protocol: /^https?$/, message: 'URL ảnh phải bắt đầu bằng http:// hoặc https://' }).max(500)])
    .nullish()
    .transform((v) => v || null),
  prepTime: minutes.default(0),
  cookTime: minutes.default(0),
  servings: z.number().int('Phải là số nguyên').min(1, 'Ít nhất 1 khẩu phần').max(100).default(1),
  calories: z.number().int('Phải là số nguyên').min(0, 'Không được âm').max(100_000).default(0),
  proteinG: grams.default(0),
  carbsG: grams.default(0),
  fatG: grams.default(0),
  ingredients: z.array(ingredientSchema).max(50, 'Tối đa 50 nguyên liệu').default([]),
  instructions: z.array(instructionSchema).max(50, 'Tối đa 50 bước').default([]),
});
export type RecipeBody = z.infer<typeof recipeBodySchema>;

export const listQuerySchema = z.object({
  search: z.string().trim().max(150).optional(),
});
export type ListQuery = z.infer<typeof listQuerySchema>;

export const idSchema = z.coerce.number().int().positive();
