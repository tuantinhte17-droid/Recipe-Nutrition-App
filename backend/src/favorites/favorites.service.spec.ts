import { NotFoundException } from '@nestjs/common';
import { QueryFailedError, type Repository } from 'typeorm';
import type { Recipe } from '../recipes/recipe.entity.js';
import type { Favorite } from './favorite.entity.js';
import { FavoritesService } from './favorites.service.js';

function mysqlError(code: string) {
  return new QueryFailedError('INSERT INTO favorites', [], Object.assign(new Error(code), { code }));
}

function setup(insert: () => Promise<unknown>) {
  const favorites = { insert: vi.fn(insert), delete: vi.fn(async () => ({ affected: 0 })) };
  const service = new FavoritesService(
    favorites as unknown as Repository<Favorite>,
    {} as Repository<Recipe>,
  );
  return { service, favorites };
}

describe('FavoritesService', () => {
  it('thêm mới → created = true', async () => {
    const { service, favorites } = setup(async () => ({}));
    await expect(service.add(3, 1)).resolves.toEqual({ created: true });
    expect(favorites.insert).toHaveBeenCalledWith({ userId: 3, recipeId: 1 });
  });

  it('đã có (trùng UNIQUE) → created = false, không lỗi', async () => {
    const { service } = setup(async () => Promise.reject(mysqlError('ER_DUP_ENTRY')));
    await expect(service.add(3, 1)).resolves.toEqual({ created: false });
  });

  it('món không tồn tại (khóa ngoại) → 404', async () => {
    const { service } = setup(async () => Promise.reject(mysqlError('ER_NO_REFERENCED_ROW_2')));
    await expect(service.add(3, 999)).rejects.toBeInstanceOf(NotFoundException);
  });

  it('bỏ yêu thích chỉ xóa dòng của chính người gọi', async () => {
    const { service, favorites } = setup(async () => ({}));
    await service.remove(3, 1);
    expect(favorites.delete).toHaveBeenCalledWith({ userId: 3, recipeId: 1 });
  });
});
