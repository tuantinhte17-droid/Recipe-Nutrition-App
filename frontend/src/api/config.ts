import Constants from 'expo-constants';
import { Platform } from 'react-native';

const API_PORT = 3000;

/**
 * Địa chỉ backend NestJS.
 * 1. Nếu đặt EXPO_PUBLIC_API_URL trong frontend/.env thì dùng giá trị đó
 *    (ví dụ khi backend đã deploy: https://recipe-api.example.com/api).
 * 2. Nếu không, lấy IP của máy đang chạy `npx expo start` (điện thoại thật trong
 *    cùng Wi-Fi cũng gọi được), cổng 3000.
 *    Android Emulator gọi máy tính qua 10.0.2.2 thay cho localhost.
 */
function guessDevHost(): string {
  const host = Constants.expoConfig?.hostUri?.split(':')[0];
  const isLoopback = !host || host === 'localhost' || host === '127.0.0.1';
  if (isLoopback) return Platform.OS === 'android' ? '10.0.2.2' : 'localhost';
  return host;
}

export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? `http://${guessDevHost()}:${API_PORT}/api`;
