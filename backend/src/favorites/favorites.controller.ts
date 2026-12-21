import { Controller, Delete, Get, HttpCode, Param, Post, Res } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import type { Response } from 'express';
import { idSchema } from '../recipes/recipes.schemas.js';
import type { User } from '../users/user.entity.js';
import { FavoritesService } from './favorites.service.js';

@Controller('favorites')
export class FavoritesController {
  constructor(private readonly favorites: FavoritesService) {}

  /** GET /api/favorites */
  @Get()
  list(@CurrentUser() user: User) {
    return this.favorites.list(user.id);
  }

  /** POST /api/favorites/:recipeId → 201 nếu vừa thêm, 200 nếu đã có từ trước */
  @Post(':recipeId')
  async add(
    @Param('recipeId', { schema: idSchema }) recipeId: number,
    @CurrentUser() user: User,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { created } = await this.favorites.add(user.id, recipeId);
    res.status(created ? 201 : 200);
    return { recipeId, isFavorite: true };
  }

  /** DELETE /api/favorites/:recipeId → 204 */
  @Delete(':recipeId')
  @HttpCode(204)
  async remove(@Param('recipeId', { schema: idSchema }) recipeId: number, @CurrentUser() user: User): Promise<void> {
    await this.favorites.remove(user.id, recipeId);
  }
}
