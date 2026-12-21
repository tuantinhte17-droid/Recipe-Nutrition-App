import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, type EntityManager, type Repository } from 'typeorm';
import { Favorite } from '../favorites/favorite.entity.js';
import { Ingredient, Instruction, Recipe } from './recipe.entity.js';
import { toDetail, toSummary, type RecipeDetail, type RecipeSummary } from './recipe.mapper.js';
import type { RecipeBody } from './recipes.schemas.js';

export type { RecipeDetail, RecipeSummary } from './recipe.mapper.js';

@Injectable()
export class RecipesService {
  constructor(
    @InjectRepository(Recipe) private readonly recipes: Repository<Recipe>,
    @InjectRepository(Favorite) private readonly favorites: Repository<Favorite>,
    private readonly dataSource: DataSource,
  ) {}

  async list(search: string | undefined, viewerId: number | null): Promise<RecipeSummary[]> {
    const qb = this.recipes
      .createQueryBuilder('r')
      .leftJoinAndSelect('r.user', 'u')
      .orderBy('r.id', 'ASC');

    if (viewerId === null) {
      qb.andWhere('r.userId IS NULL');
    }
    if (search) {
      // Bảng dùng collation utf8mb4_unicode_ci nên LIKE đã không phân biệt hoa thường.
      qb.andWhere('r.title LIKE :q', { q: `%${escapeLike(search)}%` });
    }

    const rows = await qb.getMany(); // id tăng dần
    // Món người dùng đăng lên đầu, mới nhất trước; sau đó món hệ thống giữ thứ tự id.
    const userPosted = rows.filter((r) => r.userId !== null).reverse();
    const system = rows.filter((r) => r.userId === null);
    return [...userPosted, ...system].map(toSummary);
  }

  async findOne(id: number, viewerId: number): Promise<RecipeDetail> {
    const recipe = await this.recipes
      .createQueryBuilder('r')
      .leftJoinAndSelect('r.user', 'u')
      .leftJoinAndSelect('r.ingredients', 'ing')
      .leftJoinAndSelect('r.instructions', 'ins')
      .where('r.id = :id', { id })
      .orderBy('ing.id', 'ASC')
      .addOrderBy('ins.stepNumber', 'ASC')
      .getOne();

    if (!recipe) {
      throw new NotFoundException(`Không tìm thấy công thức với id: ${id}`);
    }

    const isFavorite = await this.favorites.existsBy({ userId: viewerId, recipeId: id });
    return toDetail(recipe, viewerId, isFavorite);
  }

  /** POST /recipes — món mới thuộc về người đang đăng nhập. */
  async create(ownerId: number, body: RecipeBody): Promise<RecipeDetail> {
    const id = await this.dataSource.transaction(async (m) => {
      const result = await m.insert(Recipe, { ...recipeFields(body), userId: ownerId });
      const newId = Number(result.identifiers[0].id);
      await insertChildren(m, newId, body);
      return newId;
    });
    return this.findOne(id, ownerId);
  }

  /**
   * PUT /recipes/:id — thay toàn bộ món. Xóa hết nguyên liệu/bước cũ rồi mới chèn lại
   * (đánh số 1..n), trong một transaction, nên không vướng UNIQUE (recipe_id, step_number).
   */
  async update(id: number, userId: number, body: RecipeBody): Promise<RecipeDetail> {
    await this.dataSource.transaction(async (m) => {
      await lockOwnedRecipe(m, id, userId);
      await m.update(Recipe, { id }, recipeFields(body));
      await m.delete(Instruction, { recipeId: id });
      await m.delete(Ingredient, { recipeId: id });
      await insertChildren(m, id, body);
    });
    return this.findOne(id, userId);
  }

  /** DELETE /recipes/:id — nguyên liệu, bước, yêu thích bị xóa theo ON DELETE CASCADE. */
  async remove(id: number, userId: number): Promise<void> {
    await this.dataSource.transaction(async (m) => {
      await lockOwnedRecipe(m, id, userId);
      await m.delete(Recipe, { id });
    });
  }
}

/** Khóa dòng món và kiểm tra quyền: không có → 404, món hệ thống / của người khác → 403. */
async function lockOwnedRecipe(m: EntityManager, id: number, userId: number): Promise<void> {
  const row = await m.findOne(Recipe, {
    where: { id },
    select: { id: true, userId: true },
    lock: { mode: 'pessimistic_write' },
  });
  if (!row) {
    throw new NotFoundException(`Không tìm thấy công thức với id: ${id}`);
  }
  if (row.userId === null) {
    throw new ForbiddenException('Không thể sửa hoặc xóa món hệ thống');
  }
  if (row.userId !== userId) {
    throw new ForbiddenException('Bạn chỉ có thể sửa hoặc xóa món do mình tạo');
  }
}

function recipeFields(body: RecipeBody) {
  return {
    title: body.title,
    description: body.description,
    imageUrl: body.imageUrl,
    prepTime: body.prepTime,
    cookTime: body.cookTime,
    servings: body.servings,
    calories: body.calories,
    proteinG: body.proteinG,
    carbsG: body.carbsG,
    fatG: body.fatG,
  };
}

async function insertChildren(m: EntityManager, recipeId: number, body: RecipeBody): Promise<void> {
  if (body.ingredients.length) {
    await m.insert(
      Ingredient,
      body.ingredients.map((i) => ({ recipeId, name: i.name, quantity: i.quantity, unit: i.unit })),
    );
  }
  if (body.instructions.length) {
    await m.insert(
      Instruction,
      body.instructions.map((s, index) => ({ recipeId, stepNumber: index + 1, description: s.description })),
    );
  }
}

/** Thoát ký tự đặc biệt của LIKE để "50%" được tìm đúng nghĩa đen. */
function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, (c) => `\\${c}`);
}
