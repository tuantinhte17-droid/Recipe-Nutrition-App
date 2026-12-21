import { Body, Controller, Delete, Get, HttpCode, Param, Post, Put, Query } from '@nestjs/common';
import { Authenticate, CurrentUser } from '@nestjs/authentication';
import type { User } from '../users/user.entity.js';
import { idSchema, listQuerySchema, recipeBodySchema, type ListQuery, type RecipeBody } from './recipes.schemas.js';
import { RecipesService } from './recipes.service.js';

@Controller('recipes')
export class RecipesController {
  constructor(private readonly recipes: RecipesService) {}

  /** GET /api/recipes?search= — khách chỉ thấy món hệ thống */
  @Get()
  @Authenticate({ optional: true })
  list(@Query({ schema: listQuerySchema }) query: ListQuery, @CurrentUser() user: User | null) {
    return this.recipes.list(query.search || undefined, user?.id ?? null);
  }

  /** GET /api/recipes/:id */
  @Get(':id')
  findOne(@Param('id', { schema: idSchema }) id: number, @CurrentUser() user: User) {
    return this.recipes.findOne(id, user.id);
  }

  /** POST /api/recipes → 201 chi tiết món vừa tạo */
  @Post()
  create(@Body({ schema: recipeBodySchema }) body: RecipeBody, @CurrentUser() user: User) {
    return this.recipes.create(user.id, body);
  }

  /** PUT /api/recipes/:id — chỉ chủ món; món hệ thống → 403 */
  @Put(':id')
  update(
    @Param('id', { schema: idSchema }) id: number,
    @Body({ schema: recipeBodySchema }) body: RecipeBody,
    @CurrentUser() user: User,
  ) {
    return this.recipes.update(id, user.id, body);
  }

  /** DELETE /api/recipes/:id → 204 — chỉ chủ món */
  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id', { schema: idSchema }) id: number, @CurrentUser() user: User): Promise<void> {
    await this.recipes.remove(id, user.id);
  }
}
