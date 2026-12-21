import { z } from 'zod';

export const updateMeSchema = z
  .object({
    fullName: z.string().trim().min(1, 'Họ tên không được để trống').max(100, 'Họ tên tối đa 100 ký tự'),
    email: z.string().trim().toLowerCase().pipe(z.email('Email không hợp lệ').max(150)),
  })
  .partial()
  .refine((b) => b.fullName !== undefined || b.email !== undefined, {
    message: 'Cần gửi ít nhất một trường: fullName hoặc email',
  });
export type UpdateMeBody = z.infer<typeof updateMeSchema>;
