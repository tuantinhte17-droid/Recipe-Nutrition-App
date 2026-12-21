import { StandardSchemaValidationPipe, type INestApplication } from '@nestjs/common';

/** Cấu hình dùng chung cho main.ts và e2e test (testing app không chạy main.ts). */
export function configureApp(app: INestApplication): void {
  app.setGlobalPrefix('api');
  app.enableCors();
  app.useGlobalPipes(new StandardSchemaValidationPipe());
}
