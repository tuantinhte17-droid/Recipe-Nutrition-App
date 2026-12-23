# Recipe & Nutrition — app Expo

React Native + Expo (SDK 58) + TypeScript, điều hướng bằng expo-router.
Lấy dữ liệu từ backend NestJS (`../backend`) qua REST API (JSON + JWT).

## Chạy thử

```bash
# Terminal 1 — backend (cần MySQL đang chạy)
cd backend
npm run start:dev

# Terminal 2 — app
cd frontend
npm install        # lần đầu
npx expo start
```

App tự gọi `http://<IP máy tính>:3000/api` (IP lấy từ Expo dev server; Android Emulator dùng `10.0.2.2`).
Muốn trỏ tới server khác: tạo `frontend/.env` theo `.env.example` và đặt `EXPO_PUBLIC_API_URL`.
Địa chỉ đang dùng hiện ở cuối tab **Tôi**.

- Điện thoại: cài **Expo Go**, quét mã QR (cùng Wi-Fi với máy tính).
- Android Emulator: bấm `a`. iOS Simulator (cần Xcode): bấm `i`.
- Nếu app hiển thị lạ sau khi đổi cấu hình: `npx expo start --clear`.

## Cấu trúc

```
src/
├── app/                 # màn hình (expo-router)
│   ├── _layout.tsx      # tải font, provider, Stack
│   ├── (tabs)/          # Món ăn · Yêu thích · Thêm món · Tôi
│   ├── recipe/[id].tsx  # chi tiết món
│   └── recipe/edit/[id].tsx  # sửa món
├── api/                 # axios client (gắn token, xử lý 401), địa chỉ server, các hàm gọi API
├── components/          # RecipeCard, RecipeForm, NutritionLabel, MacroBar, SearchBar...
├── context/             # AuthContext: JWT lưu trong expo-secure-store
├── hooks/queries.ts     # TanStack Query: danh sách, chi tiết, yêu thích, thêm/sửa/xóa món
├── theme/               # màu, chữ, khoảng cách
├── types/               # kiểu dữ liệu khớp API
└── utils/               # định dạng số, thời gian; kiểm tra email, đọc số người dùng nhập
```

## Đã có / chưa có

- [x] Trang chủ: danh sách từ API, tìm kiếm (chờ 350 ms sau khi gõ), lọc, kéo để làm mới
- [x] Khách chỉ thấy món hệ thống; bấm vào món → hỏi đăng nhập
- [x] Đăng nhập / đăng ký / đăng xuất, giữ phiên khi tắt mở app
- [x] Chi tiết món, nút tim (đổi ngay, lỗi thì hoàn tác), tab Yêu thích
- [x] Trạng thái đang tải / lỗi mạng / danh sách rỗng
- [x] Sửa họ tên / email ở tab **Tôi**
- [x] Thêm món (tab **Thêm món**), sửa / xóa món của mình (nút bút chì và cuối trang chi tiết)
- [x] Mở app lúc mất mạng: vẫn giữ phiên, tab **Tôi** cho thử tải lại hồ sơ
