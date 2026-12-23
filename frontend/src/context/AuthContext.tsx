/**
 * Phiên đăng nhập: JWT lưu trong expo-secure-store (Keychain / Keystore),
 * tự gắn vào mọi request qua api/client.ts.
 */
import { useQueryClient } from '@tanstack/react-query';
import * as SecureStore from 'expo-secure-store';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';
import { setAccessToken, setUnauthorizedHandler, statusOf } from '@/api/client';
import { authApi } from '@/api/endpoints';
import type { AuthResult, User } from '@/types';

const TOKEN_KEY = 'accessToken';

type Status = 'loading' | 'guest' | 'signedIn';

interface AuthValue {
  status: Status;
  user: User | null;
  /** Trả về người vừa đăng nhập (để chào bằng tên). */
  signIn: (email: string, password: string) => Promise<User>;
  register: (fullName: string, email: string, password: string) => Promise<User>;
  signOut: () => Promise<void>;
  setUser: (user: User) => void;
  /**
   * Gọi lại GET /users/me. Dùng khi status = 'signedIn' nhưng user = null
   * (mở app lúc mất mạng: vẫn giữ token nhưng chưa lấy được hồ sơ).
   */
  reloadUser: () => Promise<void>;
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<Status>('loading');
  const [user, setUser] = useState<User | null>(null);

  const signOut = useCallback(async () => {
    setAccessToken(null);
    await SecureStore.deleteItemAsync(TOKEN_KEY);
    setUser(null);
    setStatus('guest');
    // Xóa cache của người cũ (danh sách món khác nhau giữa khách và người đã đăng nhập).
    queryClient.clear();
  }, [queryClient]);

  const startSession = useCallback(
    async (result: AuthResult): Promise<User> => {
      setAccessToken(result.accessToken);
      await SecureStore.setItemAsync(TOKEN_KEY, result.accessToken);
      queryClient.clear();
      setUser(result.user);
      setStatus('signedIn');
      return result.user;
    },
    [queryClient],
  );

  // Mở app: đọc token đã lưu và kiểm tra còn hợp lệ không.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const token = await SecureStore.getItemAsync(TOKEN_KEY);
      if (!token) {
        if (!cancelled) setStatus('guest');
        return;
      }
      setAccessToken(token);
      try {
        const me = await authApi.me();
        if (cancelled) return;
        setUser(me);
        setStatus('signedIn');
      } catch (error) {
        if (cancelled) return;
        if (statusOf(error) === 401) {
          await signOut();
        } else {
          // Mất mạng / server tắt: vẫn giữ token, coi như đã đăng nhập; request sau sẽ báo lỗi mạng.
          setStatus('signedIn');
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [signOut]);

  /** Tải lại hồ sơ. Lỗi được ném ra cho nơi gọi; 401 thì interceptor đã tự đăng xuất. */
  const reloadUser = useCallback(async () => {
    setUser(await authApi.me());
  }, []);

  // Mở app lúc mất mạng: có token nhưng chưa có hồ sơ → thử lại mỗi lần app quay lại foreground.
  useEffect(() => {
    if (status !== 'signedIn' || user) return;
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') reloadUser().catch(() => {});
    });
    return () => sub.remove();
  }, [status, user, reloadUser]);

  // Token hết hạn giữa chừng → về chế độ khách.
  useEffect(() => {
    setUnauthorizedHandler(() => void signOut());
    return () => setUnauthorizedHandler(null);
  }, [signOut]);

  const value = useMemo<AuthValue>(
    () => ({
      status,
      user,
      signIn: async (email, password) => startSession(await authApi.login({ email, password })),
      register: async (fullName, email, password) =>
        startSession(await authApi.register({ fullName, email, password })),
      signOut,
      setUser,
      reloadUser,
    }),
    [status, user, startSession, signOut, reloadUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth phải nằm trong <AuthProvider>');
  return ctx;
}
