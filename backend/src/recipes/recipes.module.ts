import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Favorite } from '../favorites/favorite.entity.js';
import { Ingredient, Instruction, Recipe } from './recipe.entity.js';
import { RecipesController } from './recipes.controller.js';
import { RecipesService } from './recipes.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Recipe, Ingredient, Instruction, Favorite])],
  controllers: [RecipesController],
  providers: [RecipesService],
})
export class RecipesModule {}
