import { ForbiddenException, NotFoundException } from '@nestjs/common';
import type { DataSource, Repository } from 'typeorm';
import type { Favorite } from '../favorites/favorite.entity.js';
import { Ingredient, Instruction, Recipe } from './recipe.entity.js';
import { recipeBodySchema } from './recipes.schemas.js';
import { RecipesService } from './recipes.service.js';

/** Query builder giả: ghi lại các điều kiện where và trả về dữ liệu cho sẵn. */
function fakeQueryBuilder(result: { many?: Recipe[]; one?: Recipe | null }) {
  const wheres: [string, unknown][] = [];
  const qb = {
    wheres,
    leftJoinAndSelect: () => qb,
    orderBy: () => qb,
    addOrderBy: () => qb,
    where: (sql: string, params?: unknown) => (wheres.push([sql, params]), qb),
    andWhere: (sql: string, params?: unknown) => (wheres.push([sql, params]), qb),
    getMany: async () => result.many ?? [],
    getOne: async () => result.one ?? null,
  };
  return qb;
}

const systemRecipe = {
  id: 1,
  title: 'Phở bò',
  description: '  Món truyền thống  ',
  imageUrl: '',
  prepTime: 20,
  cookTime: 60,
  servings: 2,
  calories: 450,
  proteinG: 30,
  carbsG: 55,
  fatG: 10,
  userId: null,
  user: null,
  ingredients: [{ id: 5, name: 'Bánh phở', quantity: 200, unit: 'g' }],
  instructions: [{ id: 7, stepNumber: 1, description: 'Nấu nước dùng' }],
} as unknown as Recipe;

/** EntityManager giả trong transaction: ghi lại thứ tự các lệnh ghi. */
function fakeManager(locked: { id: number; userId: number | null } | null) {
  const calls: [string, unknown, unknown][] = [];
  const name = (target: unknown) => (target as { name: string }).name;
  const manager = {
    calls,
    findOne: vi.fn(async () => locked),
    insert: vi.fn(async (target: unknown, values: unknown) => {
      calls.push(['insert', name(target), values]);
      return { identifiers: [{ id: 42 }] };
    }),
    update: vi.fn(async (target: unknown, where: unknown, values: unknown) => {
      calls.push(['update', name(target), { where, values }]);
    }),
    delete: vi.fn(async (target: unknown, where: unknown) => {
      calls.push(['delete', name(target), where]);
    }),
  };
  return manager;
}

function setup(
  result: { many?: Recipe[]; one?: Recipe | null },
  isFavorite = false,
  locked: { id: number; userId: number | null } | null = null,
) {
  const qb = fakeQueryBuilder(result);
  const recipes = { createQueryBuilder: () => qb } as unknown as Repository<Recipe>;
  const favorites = { existsBy: vi.fn().mockResolvedValue(isFavorite) };
  const manager = fakeManager(locked);
  const dataSource = { transaction: (fn: (m: unknown) => unknown) => fn(manager) } as unknown as DataSource;
  const service = new RecipesService(recipes, favorites as unknown as Repository<Favorite>, dataSource);
  return { service, qb, favorites, manager };
}

const body = recipeBodySchema.parse({
  title: '  Bún riêu ',
  imageUrl: '',
  proteinG: 12.345,
  ingredients: [{ name: 'Cua đồng', quantity: 300, unit: 'g' }, { name: 'Muối' }],
  instructions: [{ description: 'Giã cua' }, { description: 'Lọc lấy nước' }],
});

describe('RecipesService', () => {
  it('khách chỉ thấy món hệ thống (user_id IS NULL)', async () => {
    const { service, qb } = setup({ many: [systemRecipe] });
    const list = await service.list(undefined, null);
    expect(qb.wheres).toContainEqual(['r.userId IS NULL', undefined]);
    expect(list[0]).toMatchObject({ id: 1, authorName: 'Hệ thống', isSystem: true, imageUrl: null });
  });

  it('người đăng nhập thấy mọi món; từ khóa được thoát ký tự LIKE', async () => {
    const { service, qb } = setup({ many: [] });
    await service.list('50%_off', 3);
    expect(qb.wheres).toEqual([['r.title LIKE :q', { q: '%50\\%\\_off%' }]]);
  });

  it('món người dùng đăng lên đầu (mới nhất trước), món hệ thống giữ thứ tự id', async () => {
    const recipe = (id: number, userId: number | null) => ({ ...systemRecipe, id, userId }) as Recipe;
    // query trả theo id tăng dần
    const { service } = setup({ many: [recipe(1, null), recipe(2, null), recipe(10, 3), recipe(11, null), recipe(12, 4)] });
    const list = await service.list(undefined, 3);
    expect(list.map((r) => r.id)).toEqual([12, 10, 1, 2, 11]);
  });

  it('chi tiết món: trả nguyên liệu, các bước, isFavorite và isOwner', async () => {
    const { service, favorites } = setup({ one: systemRecipe }, true);
    const detail = await service.findOne(1, 3);
    expect(favorites.existsBy).toHaveBeenCalledWith({ userId: 3, recipeId: 1 });
    expect(detail).toMatchObject({
      description: 'Món truyền thống',
      isFavorite: true,
      isOwner: false,
      ingredients: [{ id: 5, name: 'Bánh phở', quantity: 200, unit: 'g' }],
      instructions: [{ id: 7, stepNumber: 1, description: 'Nấu nước dùng' }],
    });
  });

  it('chủ món thấy isOwner = true', async () => {
    const own = { ...systemRecipe, userId: 3, user: { fullName: 'An' } } as unknown as Recipe;
    const { service } = setup({ one: own });
    const detail = await service.findOne(1, 3);
    expect(detail).toMatchObject({ isOwner: true, isSystem: false, authorName: 'An' });
  });

  it('không tìm thấy món → 404', async () => {
    const { service } = setup({ one: null });
    await expect(service.findOne(404, 3)).rejects.toBeInstanceOf(NotFoundException);
  });

  describe('ghi dữ liệu', () => {
    const own = { ...systemRecipe, userId: 3, user: { fullName: 'An' } } as unknown as Recipe;

    it('schema: cắt khoảng trắng, URL rỗng → null, làm tròn gam, giá trị mặc định', () => {
      expect(body).toMatchObject({ title: 'Bún riêu', imageUrl: null, proteinG: 12.3, servings: 1, calories: 0 });
      expect(body.ingredients[1]).toEqual({ name: 'Muối', quantity: null, unit: null });
      expect(recipeBodySchema.safeParse({ title: 'x', calories: -1 }).success).toBe(false);
      expect(recipeBodySchema.safeParse({ title: 'x', imageUrl: 'javascript:alert(1)' }).success).toBe(false);
    });

    it('tạo món: gán chủ là người gọi, đánh số bước 1..n', async () => {
      const { service, manager } = setup({ one: own });
      await service.create(3, body);
      expect(manager.calls[0]).toEqual(['insert', Recipe.name, expect.objectContaining({ title: 'Bún riêu', userId: 3 })]);
      expect(manager.calls[2]).toEqual([
        'insert',
        Instruction.name,
        [
          { recipeId: 42, stepNumber: 1, description: 'Giã cua' },
          { recipeId: 42, stepNumber: 2, description: 'Lọc lấy nước' },
        ],
      ]);
    });

    it('sửa món của mình: xóa bước/nguyên liệu cũ trước rồi mới chèn lại', async () => {
      const { service, manager } = setup({ one: own }, false, { id: 1, userId: 3 });
      await service.update(1, 3, body);
      expect(manager.calls.map(([op, target]) => `${op} ${target}`)).toEqual([
        `update ${Recipe.name}`,
        `delete ${Instruction.name}`,
        `delete ${Ingredient.name}`,
        `insert ${Ingredient.name}`,
        `insert ${Instruction.name}`,
      ]);
    });

    it.each([
      ['món hệ thống', { id: 1, userId: null }],
      ['món của người khác', { id: 1, userId: 99 }],
    ])('sửa/xóa %s → 403 và không ghi gì', async (_label, locked) => {
      const { service, manager } = setup({ one: own }, false, locked);
      await expect(service.update(1, 3, body)).rejects.toBeInstanceOf(ForbiddenException);
      await expect(service.remove(1, 3)).rejects.toBeInstanceOf(ForbiddenException);
      expect(manager.calls).toEqual([]);
    });

    it('sửa/xóa món không tồn tại → 404', async () => {
      const { service } = setup({ one: null }, false, null);
      await expect(service.remove(404, 3)).rejects.toBeInstanceOf(NotFoundException);
    });

    it('xóa món của mình', async () => {
      const { service, manager } = setup({}, false, { id: 1, userId: 3 });
      await service.remove(1, 3);
      expect(manager.calls).toEqual([['delete', Recipe.name, { id: 1 }]]);
    });
  });
});
