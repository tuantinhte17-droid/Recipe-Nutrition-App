import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthenticationModule } from '@nestjs/authentication';
import { TypeOrmModule } from '@nestjs/typeorm';
import { createObserveModule } from '@nestjs/observe';
import { AuthModule } from './auth/auth.module.js';
import { Favorite } from './favorites/favorite.entity.js';
import { FavoritesModule } from './favorites/favorites.module.js';
import { Ingredient, Instruction, Recipe } from './recipes/recipe.entity.js';
import { RecipesModule } from './recipes/recipes.module.js';
import { User } from './users/user.entity.js';
import { UsersModule } from './users/users.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    // Chỉ gửi dữ liệu theo dõi khi đã đặt OBSERVE_APP_KEY trong .env (mặc định: không gửi gì).
    // Giá trị này được đọc ngay lúc import file, TRƯỚC khi ConfigModule.forRoot() bên dưới nạp .env,
    // nên các lệnh npm start* nạp .env sẵn bằng --env-file (xem package.json).
    ObserveModule.forRoot({
      appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
      appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
      serviceId: 'recipe-nutrition-backend',
    }),
    ConfigModule.forRoot({ isGlobal: true }),

    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const host = config.get<string>('DB_HOST', '127.0.0.1');
        return {
          type: 'mysql' as const,
          host,
          port: Number(config.get('DB_PORT', 3306)),
          username: config.getOrThrow<string>('DB_USER'),
          password: config.get<string>('DB_PASSWORD', ''),
          database: config.get<string>('DB_NAME', 'recipe_nutrition'),
          charset: 'utf8mb4_unicode_ci',
          // Trả BIGINT (id) về dạng number thay vì chuỗi.
          supportBigNumbers: true,
          bigNumberStrings: false,
          entities: [User, Recipe, Ingredient, Instruction, Favorite],
          // Bảng do database/recipe_nutrition_table.sql tạo: không để ORM tự sửa cấu trúc.
          synchronize: false,
          extra: {
            // MySQL 8 (caching_sha2_password): lần đăng nhập đầu sau khi MySQL khởi động, qua kết nối không TLS,
            // máy chủ bắt client lấy khóa RSA của nó. Chỉ cho phép khi MySQL chạy trên chính máy này
            // (không có đường mạng nào để tráo khóa); MySQL ở máy khác thì phải bật rõ bằng DB_ALLOW_PUBLIC_KEY_RETRIEVAL=true.
            allowPublicKeyRetrieval:
              ['127.0.0.1', 'localhost', '::1'].includes(host) ||
              config.get('DB_ALLOW_PUBLIC_KEY_RETRIEVAL') === 'true',
          },
        };
      },
    }),

    // Global guard: mọi route cần token, trừ route có @Public() hoặc @Authenticate({ optional: true }).
    AuthenticationModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        accessToken: {
          key: config.getOrThrow<string>('JWT_SECRET'),
          ttl: config.get('JWT_TTL', '7d'),
        },
        refreshToken: false,
      }),
    }),

    AuthModule,
    UsersModule,
    RecipesModule,
    FavoritesModule,
  ],
})
export class AppModule {}
