import axios, { isAxiosError } from 'axios';
import { API_URL } from './config';

export const api = axios.create({ baseURL: API_URL, timeout: 15_000 });

let accessToken: string | null = null;
let onUnauthorized: (() => void) | null = null;

/** AuthContext gọi hàm này khi đăng nhập / đăng xuất. */
export function setAccessToken(token: string | null) {
  accessToken = token;
}

/** Được gọi khi server trả 401 cho một request có gửi token (token hết hạn / tài khoản bị xóa). */
export function setUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorized = handler;
}

api.interceptors.request.use((config) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error: unknown) => {
    if (isAxiosError(error) && error.response?.status === 401 && error.config?.headers?.Authorization) {
      onUnauthorized?.();
    }
    return Promise.reject(error);
  },
);

/** Lấy câu thông báo lỗi dễ hiểu từ phản hồi của NestJS ({ statusCode, message }). */
export function errorMessage(error: unknown): string {
  if (isAxiosError(error)) {
    if (!error.response) {
      return `Không kết nối được máy chủ (${API_URL}). Kiểm tra backend đã chạy và điện thoại cùng Wi-Fi với máy tính.`;
    }
    const message: unknown = error.response.data?.message;
    if (typeof message === 'string') return message;
    if (Array.isArray(message)) {
      return message
        .map((m: unknown) => (typeof m === 'string' ? m : (m as { message?: string })?.message))
        .filter(Boolean)
        .join('\n');
    }
    return `Máy chủ báo lỗi ${error.response.status}.`;
  }
  return 'Đã có lỗi xảy ra. Thử lại sau.';
}

export function statusOf(error: unknown): number | undefined {
  return isAxiosError(error) ? error.response?.status : undefined;
}
