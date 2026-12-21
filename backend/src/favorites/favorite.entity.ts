import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, Unique } from 'typeorm';
import { toNumber } from '../common/transformers.js';

@Entity('favorites')
@Unique('uq_favorites_user_recipe', ['userId', 'recipeId'])
export class Favorite {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @Column({ name: 'user_id', type: 'bigint', transformer: toNumber })
  userId: number;

  @Column({ name: 'recipe_id', type: 'bigint', transformer: toNumber })
  recipeId: number;

  @CreateDateColumn({ name: 'created_at', type: 'datetime' })
  createdAt: Date;
}
