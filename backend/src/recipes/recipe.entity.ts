import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { toNumber } from '../common/transformers.js';
import { User } from '../users/user.entity.js';

@Entity('recipes')
export class Recipe {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @Column({ length: 150 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ name: 'image_url', type: 'varchar', length: 500, nullable: true })
  imageUrl: string | null;

  @Column({ name: 'prep_time', type: 'int', default: 0 })
  prepTime: number;

  @Column({ name: 'cook_time', type: 'int', default: 0 })
  cookTime: number;

  @Column({ type: 'int', default: 1 })
  servings: number;

  // Dinh dưỡng tính trên mỗi khẩu phần
  @Column({ type: 'int', default: 0 })
  calories: number;

  @Column({ name: 'protein_g', type: 'decimal', precision: 6, scale: 1, default: 0, transformer: toNumber })
  proteinG: number;

  @Column({ name: 'carbs_g', type: 'decimal', precision: 6, scale: 1, default: 0, transformer: toNumber })
  carbsG: number;

  @Column({ name: 'fat_g', type: 'decimal', precision: 6, scale: 1, default: 0, transformer: toNumber })
  fatG: number;

  /** NULL = món hệ thống (dữ liệu mẫu), có giá trị = món do người dùng đăng. */
  @Column({ name: 'user_id', type: 'bigint', nullable: true, transformer: toNumber })
  userId: number | null;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'user_id' })
  user: Relation<User> | null;

  @OneToMany(() => Ingredient, (i) => i.recipe, { cascade: true })
  ingredients: Relation<Ingredient>[];

  @OneToMany(() => Instruction, (i) => i.recipe, { cascade: true })
  instructions: Relation<Instruction>[];

  @CreateDateColumn({ name: 'created_at', type: 'datetime' })
  createdAt: Date;
}

@Entity('ingredients')
export class Ingredient {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @Column({ name: 'recipe_id', type: 'bigint', transformer: toNumber })
  recipeId: number;

  @ManyToOne(() => Recipe, (r) => r.ingredients, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'recipe_id' })
  recipe: Relation<Recipe>;

  @Column({ length: 150 })
  name: string;

  /** Cho phép NULL, ví dụ "chút muối". */
  @Column({ type: 'decimal', precision: 8, scale: 2, nullable: true, transformer: toNumber })
  quantity: number | null;

  @Column({ type: 'varchar', length: 30, nullable: true })
  unit: string | null;
}

@Entity('instructions')
export class Instruction {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @Column({ name: 'recipe_id', type: 'bigint', transformer: toNumber })
  recipeId: number;

  @ManyToOne(() => Recipe, (r) => r.instructions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'recipe_id' })
  recipe: Relation<Recipe>;

  @Column({ name: 'step_number', type: 'int' })
  stepNumber: number;

  @Column({ type: 'text' })
  description: string;
}
