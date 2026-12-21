import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';
import { isDuplicateKey, isMissingReference } from '../common/db-errors.js';
import { Recipe } from '../recipes/recipe.entity.js';
import { toSummary, type RecipeSummary } from '../recipes/recipe.mapper.js';
import { Favorite } from './favorite.entity.js';

@Injectable()
export class FavoritesService {
  constructor(
    @InjectRepository(Favorite) private readonly favorites: Repository<Favorite>,
    @InjectRepository(Recipe) private readonly recipes: Repository<Recipe>,
  ) {}

  /** Món yêu thích của chính người gọi, mới lưu nhất lên đầu. */
  async list(userId: number): Promise<RecipeSummary[]> {
    const rows = await this.recipes
      .createQueryBuilder('r')
      .innerJoin(Favorite, 'f', 'f.recipeId = r.id AND f.userId = :userId', { userId })
      .leftJoinAndSelect('r.user', 'u')
      .orderBy('f.createdAt', 'DESC')
      .addOrderBy('f.id', 'DESC')
      .getMany();
    return rows.map(toSummary);
  }

  /** Trả `created: false` nếu món đã có trong danh sách (controller trả 200 thay vì 201). */
  async add(userId: number, recipeId: number): Promise<{ created: boolean }> {
    try {
      await this.favorites.insert({ userId, recipeId });
      return { created: true };
    } catch (error) {
      if (isDuplicateKey(error)) return { created: false };
      if (isMissingReference(error)) {
        throw new NotFoundException(`Không tìm thấy công thức với id: ${recipeId}`);
      }
      throw error;
    }
  }

  /** Bỏ yêu thích; gọi lại nhiều lần vẫn thành công. */
  async remove(userId: number, recipeId: number): Promise<void> {
    await this.favorites.delete({ userId, recipeId });
  }
}
