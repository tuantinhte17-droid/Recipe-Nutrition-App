import { z } from 'zod';

const email = z.string().trim().toLowerCase().pipe(z.email('Email không hợp lệ').max(150));

export const registerSchema = z.object({
  fullName: z.string().trim().min(1, 'Họ tên không được để trống').max(100),
  email,
  password: z.string().min(6, 'Mật khẩu tối thiểu 6 ký tự').max(72, 'Mật khẩu tối đa 72 ký tự'),
});
export type RegisterBody = z.infer<typeof registerSchema>;

// Đăng nhập không kiểm tra độ dài mật khẩu: mật khẩu đặt theo quy tắc cũ vẫn phải dùng được.
export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Vui lòng nhập mật khẩu').max(1024),
});
export type LoginBody = z.infer<typeof loginSchema>;
