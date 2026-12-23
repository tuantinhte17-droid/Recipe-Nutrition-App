# 🍳 Recipe & Nutrition App

Ứng dụng quản lý công thức nấu ăn và giá trị dinh dưỡng, chạy trên **Android và iOS**.
Toàn bộ dự án viết bằng **TypeScript**: backend NestJS cung cấp REST API (JSON + JWT), app di động React Native (Expo) gọi API đó.

---

## 📁 Cấu trúc dự án

```text
Recipe-Nutrition-App/
├── backend/    # REST API — NestJS + TypeORM + MySQL, xác thực JWT
├── frontend/   # App di động — React Native + Expo (expo-router, TanStack Query)
├── database/   # Script tạo CSDL MySQL + dữ liệu mẫu
└── docs/       # Kế hoạch chuyển đổi (Spring Boot + Android → NestJS + Expo)
```

Chi tiết từng phần: [backend/README.md](backend/README.md) · [frontend/README.md](frontend/README.md)

---

## 🛠 Công nghệ sử dụng

| Phần | Công nghệ |
|---|---|
| **Backend** | NestJS, TypeORM, MySQL 8, JWT (`@nestjs/authentication`), bcrypt, Zod, Vitest |
| **Frontend** | React Native + Expo, expo-router, axios, TanStack Query, expo-secure-store |
| **Database** | MySQL 8.0.19+ (utf8mb4) |

---

## ✨ Chức năng

- Chế độ khách: xem danh sách món có sẵn trong app, tìm kiếm theo tên.
- Đăng ký / đăng nhập / đăng xuất, giữ phiên khi tắt mở app (JWT lưu trong Keychain / Keystore).
- Chi tiết món: thời gian, khẩu phần, bảng dinh dưỡng (calo, đạm, tinh bột, chất béo), nguyên liệu, các bước.
- Lưu món yêu thích.
- Thêm món của riêng mình; chỉ chủ món mới sửa / xóa được, món có sẵn trong app không sửa được.
- Sửa họ tên, email trong tab **Tôi**.

---

## 📡 REST API

Tiền tố chung `http://localhost:3000/api`. Các route cần đăng nhập gửi header `Authorization: Bearer <accessToken>`;
server tự biết ai đang gọi từ token, không nhận `userId` từ client.

| Nhóm | Method | Endpoint | Xác thực | Mô tả |
|---|---|---|---|---|
| **Xác thực** | `POST` | `/auth/register` | Không | Đăng ký, trả `{ accessToken, expiresIn, user }` |
| | `POST` | `/auth/login` | Không | Đăng nhập, trả `{ accessToken, expiresIn, user }` |
| **Người dùng** | `GET` | `/users/me` | Bắt buộc | Hồ sơ người đang đăng nhập |
| | `PUT` | `/users/me` | Bắt buộc | Đổi họ tên / email |
| **Công thức** | `GET` | `/recipes?search=` | Tùy chọn | Khách: chỉ món hệ thống. Đã đăng nhập: tất cả món |
| | `GET` | `/recipes/:id` | Bắt buộc | Chi tiết, nguyên liệu, các bước, `isFavorite`, `isOwner` |
| | `POST` | `/recipes` | Bắt buộc | Thêm món |
| | `PUT` | `/recipes/:id` | Bắt buộc | Sửa món (chỉ chủ món) |
| | `DELETE` | `/recipes/:id` | Bắt buộc | Xóa món (chỉ chủ món) |
| **Yêu thích** | `GET` | `/favorites` | Bắt buộc | Danh sách món yêu thích |
| | `POST` | `/favorites/:recipeId` | Bắt buộc | Thêm vào yêu thích |
| | `DELETE` | `/favorites/:recipeId` | Bắt buộc | Bỏ yêu thích |

Mã lỗi, body mẫu và ràng buộc dữ liệu: xem [backend/README.md](backend/README.md).

---

## 🚀 Hướng dẫn chạy nhanh

Cần cài: **Node.js 22+**, **MySQL 8**, app **Expo Go** trên điện thoại (hoặc Android Emulator / iOS Simulator).

### 1. Backend + Database

```bash
cd backend
cp .env.example .env     # điền DB_USER, DB_PASSWORD; tạo JWT_SECRET bằng: openssl rand -base64 48
npm install
npm run db:reset         # tạo CSDL recipe_nutrition + nạp món mẫu (XÓA dữ liệu cũ, có hỏi xác nhận)
npm run start:dev        # API chạy tại http://localhost:3000/api
```

Tài khoản demo: `test@example.com` / `password123`.

### 2. Frontend (app Expo)

```bash
cd frontend
npm install
npx expo start
```

- Điện thoại thật: mở **Expo Go**, quét mã QR. Điện thoại và máy tính phải **cùng Wi-Fi**.
- Android Emulator: bấm `a`. iOS Simulator (cần Xcode): bấm `i`.

App tự gọi backend ở `http://<IP máy tính>:3000/api` (Android Emulator dùng `10.0.2.2`).
Muốn trỏ tới server khác (ví dụ backend đã deploy): tạo `frontend/.env` theo `frontend/.env.example`
và đặt `EXPO_PUBLIC_API_URL`. Địa chỉ đang dùng hiện ở cuối tab **Tôi** trong app.

### 3. Test backend

```bash
cd backend
npm test            # unit test
npm run test:e2e    # e2e test
```
