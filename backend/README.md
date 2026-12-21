# Recipe API — NestJS

Backend mới của Recipe & Nutrition App (NestJS 12 + TypeORM + MySQL + JWT). Dùng CSDL MySQL `recipe_nutrition` tạo từ thư mục `database/`.

## Chạy

```bash
cp .env.example .env      # điền DB_USER, DB_PASSWORD; tạo JWT_SECRET bằng: openssl rand -base64 48
npm install
npm run start:dev         # http://localhost:3000/api
```

## Database (MySQL 8.0.19+)

```bash
npm run db:reset   # XÓA và tạo lại database recipe_nutrition + nạp 21 món mẫu (hỏi xác nhận; thêm --yes để bỏ qua)
npm run db:seed    # Chỉ nạp lại món mẫu, giữ nguyên tài khoản và món người dùng đăng
```

Hai lệnh chạy `database/recipe_nutrition_table.sql` và `database/recipes_seed.sql` ở thư mục gốc,
dùng thông tin kết nối trong `.env`. Tài khoản demo: `test@example.com` / `password123`.

## API

| Method | Đường dẫn | Xác thực | Mô tả |
|---|---|---|---|
| POST | `/api/auth/register` | Không | Đăng ký → 201 `{ accessToken, expiresIn, user }`. Email trùng → 409 |
| POST | `/api/auth/login` | Không | Đăng nhập → 200 `{ accessToken, expiresIn, user }` |
| GET | `/api/users/me` | Bắt buộc | Hồ sơ người đang đăng nhập |
| PUT | `/api/users/me` | Bắt buộc | Đổi `fullName` / `email` (gửi ít nhất một). Email trùng → 409 |
| GET | `/api/recipes?search=` | Tùy chọn | Khách: chỉ món hệ thống. Có token: tất cả món — món người dùng đăng lên đầu (mới nhất trước), rồi đến món hệ thống |
| GET | `/api/recipes/:id` | Bắt buộc | Chi tiết + nguyên liệu + các bước + `isFavorite`, `isOwner` |
| POST | `/api/recipes` | Bắt buộc | Tạo món, chủ là người gọi → 201 chi tiết món |
| PUT | `/api/recipes/:id` | Bắt buộc | Thay toàn bộ món. Món hệ thống / của người khác → 403 |
| DELETE | `/api/recipes/:id` | Bắt buộc | Xóa món của mình → 204. Món hệ thống / của người khác → 403 |
| GET | `/api/favorites` | Bắt buộc | Món yêu thích của mình, mới lưu nhất lên đầu |
| POST | `/api/favorites/:recipeId` | Bắt buộc | Thêm → 201; đã có → 200; món không tồn tại → 404 |
| DELETE | `/api/favorites/:recipeId` | Bắt buộc | Bỏ yêu thích → 204 |

Gửi token qua header: `Authorization: Bearer <accessToken>`. Lỗi trả về dạng `{ statusCode, message }`.

Body cho `POST` / `PUT /api/recipes` (chỉ `title` bắt buộc; số bước do server đánh 1..n theo thứ tự mảng):

```json
{
  "title": "Bún riêu",
  "description": "Bún riêu cua đồng",
  "imageUrl": "https://example.com/bun-rieu.jpg",
  "prepTime": 20, "cookTime": 40, "servings": 2,
  "calories": 420, "proteinG": 22.5, "carbsG": 55, "fatG": 10,
  "ingredients": [{ "name": "Cua đồng", "quantity": 300, "unit": "g" }, { "name": "Muối" }],
  "instructions": [{ "description": "Giã cua, lọc lấy nước" }, { "description": "Nấu riêu" }]
}
```

## Test

```bash
npm test           # unit test
npm run test:e2e   # e2e test (không cần MySQL)
```
