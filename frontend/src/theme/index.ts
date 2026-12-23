/**
 * Design system — Recipe & Nutrition App (Expo)
 * Ý tưởng: "Sạp chợ" — nền xanh lá chuối, vàng nghệ của bảng giá, mực đen trên giấy trắng.
 * Điểm nhấn: kcal hiện như bảng giá treo ở sạp chợ (components/PriceTag) — "giá" của món là năng lượng.
 * Đi kèm: thanh tỉ lệ dinh dưỡng ở mép thẻ món + nhãn dinh dưỡng viền mực ở màn chi tiết.
 *
 * HAI LOẠI BỀ MẶT — chọn màu chữ theo chỗ chữ nằm:
 *  - Trên nền lá chuối (bg): dùng onBg / onBgSoft / onBgMuted / dangerOnBg.
 *  - Trên giấy (surface, paper — thẻ món, ô nhập, nút, tấm nội dung màn chi tiết): dùng ink / inkSoft / inkMuted / chili.
 */

export const colors = {
  // Nền lá chuối & chữ nằm trực tiếp trên nó
  bg: '#1F3A2C',        // nền app — xanh lá chuối đậm: ảnh món và bảng giá vàng nghệ nổi lên
  onBg: '#F3F0E4',      // tiêu đề, nhãn ô nhập, chữ chính trên nền
  onBgSoft: '#B5C7B9',  // mô tả, chú thích trên nền
  onBgMuted: '#8FA596', // chú thích phụ, viền đứt nét trên nền
  onBgLine: 'rgba(243, 240, 228, 0.3)', // viền mảnh trên nền (chip chưa chọn)
  dangerOnBg: '#FF9B8E', // lỗi trên nền (đỏ ớt quá tối để đọc trên xanh đậm)

  // Giấy
  surface: '#FFFFFF',   // thẻ, ô nhập, nút phụ, thanh tab, toast
  paper: '#F6F7F4',     // tấm nội dung màn chi tiết (đọc công thức dài)
  line: '#E2E5E0',      // viền, đường kẻ trên giấy

  // Chữ trên giấy
  ink: '#1C211E',       // chữ chính, nút phụ, đường kẻ đậm của nhãn dinh dưỡng
  inkSoft: '#5D6661',   // chữ phụ, mô tả
  inkMuted: '#8A928D',  // placeholder, chú thích

  // Thương hiệu
  turmeric: '#F2B233',  // vàng nghệ — nút chính, tab đang chọn (chữ trên nền này luôn dùng ink)
  turmericSoft: '#FCEFD0',
  leaf: '#2E6B4A',      // xanh lá — thành công, nhãn "Món của bạn"
  chili: '#D63B2F',     // đỏ ớt — tim yêu thích, xóa, lỗi

  // Dinh dưỡng (chỉ dùng cho số liệu dinh dưỡng)
  kcal: '#D63B2F',
  protein: '#3B6FD4',
  carbs: '#2E6B4A',
  fat: '#9A5BD0',
} as const;

/** Một họ chữ duy nhất: Be Vietnam Pro (@expo-google-fonts/be-vietnam-pro) — thiết kế cho tiếng Việt. */
export const fonts = {
  regular: 'BeVietnamPro_400Regular',
  medium: 'BeVietnamPro_500Medium',
  semibold: 'BeVietnamPro_600SemiBold',
  bold: 'BeVietnamPro_700Bold',
  black: 'BeVietnamPro_800ExtraBold',
} as const;

/** Thang chữ (fontSize / lineHeight). Dấu tiếng Việt cần lineHeight rộng hơn ~1.4. */
export const type = {
  display: { fontFamily: fonts.black, fontSize: 32, lineHeight: 40, letterSpacing: -0.6 }, // tên món ở chi tiết
  title: { fontFamily: fonts.bold, fontSize: 24, lineHeight: 32, letterSpacing: -0.3 },    // tiêu đề màn hình
  heading: { fontFamily: fonts.bold, fontSize: 18, lineHeight: 26 },                        // tiêu đề mục, tên món trên thẻ
  body: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 22 },
  bodyStrong: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 22 },
  caption: { fontFamily: fonts.medium, fontSize: 13, lineHeight: 18 },
  number: { fontFamily: fonts.black, fontSize: 28, lineHeight: 32, letterSpacing: -0.5 },  // số dinh dưỡng
} as const;

/** Lưới 4pt */
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48 } as const;

/** Bo góc theo cấp bậc — không dùng một bán kính cho mọi thứ */
export const radius = {
  input: 10,   // ô nhập, nút
  card: 16,    // thẻ món
  image: 14,   // ảnh trong thẻ
  sheet: 24,   // bottom sheet, ảnh lớn màn chi tiết
  pill: 999,   // chip lọc, huy hiệu
} as const;

/** Chỉ một kiểu đổ bóng, dùng cho thanh tab và bottom sheet; thẻ món dùng viền. */
export const elevation = {
  floating: {
    shadowColor: '#1C211E',
    shadowOpacity: 0.12,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
} as const;

/** Icon: lucide-react-native, nét 2px, cỡ 20 (trong dòng) / 24 (thanh tab, nút) */
export const icon = { sm: 16, md: 20, lg: 24, stroke: 2 } as const;

/** Tính % năng lượng từ đạm / tinh bột / béo cho thanh tỉ lệ dinh dưỡng. */
export function macroShare(proteinG: number, carbsG: number, fatG: number) {
  const p = proteinG * 4;
  const c = carbsG * 4;
  const f = fatG * 9;
  const total = p + c + f || 1;
  return { protein: p / total, carbs: c / total, fat: f / total };
}

/** Chiều cao thanh tab nổi — màn hình trong tab chừa khoảng này ở cuối danh sách. */
export const TAB_BAR_HEIGHT = 68;
