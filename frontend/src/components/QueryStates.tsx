import { router } from 'expo-router';
import { Lock, WifiOff } from 'lucide-react-native';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { errorMessage } from '@/api/client';
import { colors, space } from '@/theme';
import { Button } from './Button';
import { EmptyState } from './EmptyState';

export function LoadingState() {
  return (
    <View style={styles.loading} accessibilityLabel="Đang tải">
      <ActivityIndicator color={colors.onBg} />
    </View>
  );
}

export function ErrorState({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  return (
    <EmptyState
      icon={<WifiOff size={40} color={colors.onBgMuted} strokeWidth={1.5} />}
      title="Không tải được dữ liệu"
      message={errorMessage(error)}
      action={<Button label="Thử lại" kind="secondary" onPress={onRetry} />}
    />
  );
}

export function SignInRequired({ message }: { message: string }) {
  return (
    <EmptyState
      icon={<Lock size={40} color={colors.onBgMuted} strokeWidth={1.5} />}
      title="Cần đăng nhập"
      message={message}
      action={
        <View style={styles.actions}>
          <Button label="Đăng nhập" onPress={() => router.push('/login')} />
          <Button label="Tạo tài khoản" kind="secondary" onPress={() => router.push('/register')} />
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  loading: { paddingVertical: space.xxxl, alignItems: 'center' },
  actions: { gap: space.md },
});
