import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { createInterface } from 'node:readline/promises';
import mysql from 'mysql2/promise';

const root = join(import.meta.dirname, '..');
const sqlDir = join(root, '..', 'database');
const SCHEMA = join(sqlDir, 'recipe_nutrition_table.sql');
const SEED = join(sqlDir, 'recipes_seed.sql');
const DB_IN_SQL = 'recipe_nutrition';

const mode = process.argv[2];
if (mode !== 'reset' && mode !== 'seed') {
  console.error('Dùng: node scripts/db.mjs reset|seed');
  process.exit(1);
}

if (existsSync(join(root, '.env'))) process.loadEnvFile(join(root, '.env'));
const env = process.env;
const DB_HOST = env.DB_HOST ?? '127.0.0.1';

// MySQL 8 (caching_sha2_password): lần đăng nhập đầu sau khi MySQL khởi động, qua kết nối không TLS,
// máy chủ bắt client lấy khóa RSA của nó. Chỉ cho phép khi MySQL chạy trên chính máy này
// (không có đường mạng nào để tráo khóa); MySQL ở máy khác thì phải bật rõ bằng biến môi trường.
const allowPublicKeyRetrieval =
  ['127.0.0.1', 'localhost', '::1'].includes(DB_HOST) ||
  env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL === 'true';

if ((env.DB_NAME ?? DB_IN_SQL) !== DB_IN_SQL) {
  console.error(
    `Các file .sql dùng database "${DB_IN_SQL}" nhưng DB_NAME trong .env là "${env.DB_NAME}". Hãy đặt DB_NAME=${DB_IN_SQL}.`,
  );
  process.exit(1);
}

if (mode === 'reset' && !process.argv.includes('--yes')) {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const answer = await rl.question(
    `Lệnh này XÓA TOÀN BỘ database "${DB_IN_SQL}" (tài khoản, món người dùng, yêu thích) rồi tạo lại. Gõ "yes" để tiếp tục: `,
  );
  rl.close();
  if (answer.trim().toLowerCase() !== 'yes') {
    console.log('Đã hủy.');
    process.exit(0);
  }
}

const files = mode === 'reset' ? [SCHEMA, SEED] : [SEED];

let conn;
try {
  conn = await mysql.createConnection({
    host: DB_HOST,
    port: Number(env.DB_PORT ?? 3306),
    user: env.DB_USER,
    password: env.DB_PASSWORD ?? '',
    multipleStatements: true,
    charset: 'utf8mb4_unicode_ci',
    allowPublicKeyRetrieval,
  });
  for (const file of files) {
    process.stdout.write(
      `Đang chạy ${file.replace(join(root, '..') + '/', '')} ... `,
    );
    await conn.query(await readFile(file, 'utf8'));
    console.log('xong');
  }
  const [[{ n }]] = await conn.query(
    `SELECT COUNT(*) AS n FROM ${DB_IN_SQL}.recipes WHERE user_id IS NULL`,
  );
  console.log(
    `Có ${n} món hệ thống. Tài khoản demo: test@example.com / password123`,
  );
} catch (error) {
  if (error.code === 'ECONNREFUSED') {
    console.error(
      `\nKhông kết nối được MySQL tại ${env.DB_HOST ?? '127.0.0.1'}:${env.DB_PORT ?? 3306}. MySQL đã chạy chưa?`,
    );
  } else {
    console.error(
      '\nLỗi:',
      error.code ?? '',
      error.sqlMessage ?? error.message,
    );
  }
  process.exitCode = 1;
} finally {
  await conn?.end();
}
