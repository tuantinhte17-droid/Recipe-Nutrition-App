/**
 * Thông báo ngắn ở đầu màn hình, tự ẩn sau vài giây ("Đăng nhập thành công", "Đã xóa món"...).
 * Dùng: const toast = useToast(); toast('Đã lưu thay đổi.');
 */
import { CircleCheck } from 'lucide-react-native';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, elevation, icon, radius, space } from '@/theme';
import { AppText } from './AppText';

const VISIBLE_MS = 2500;

const ToastContext = createContext<(message: string) => void>(() => {});

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null);
  const seq = useRef(0);

  const show = useCallback((message: string) => {
    setToast({ id: ++seq.current, message });
    AccessibilityInfo.announceForAccessibility(message);
  }, []);

  const hide = useCallback(() => setToast(null), []);

  return (
    <ToastContext.Provider value={show}>
      {children}
      {/* key mới → thông báo mới thay thông báo cũ và đếm giờ lại từ đầu */}
      {toast ? <ToastView key={toast.id} message={toast.message} onHide={hide} /> : null}
    </ToastContext.Provider>
  );
}

function ToastView({ message, onHide }: { message: string; onHide: () => void }) {
  const insets = useSafeAreaInsets();
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.sequence([
      Animated.timing(progress, { toValue: 1, duration: 200, useNativeDriver: true }),
      Animated.delay(VISIBLE_MS),
      Animated.timing(progress, { toValue: 0, duration: 200, useNativeDriver: true }),
    ]);
    animation.start(({ finished }) => {
      if (finished) onHide();
    });
    return () => animation.stop();
  }, [progress, onHide]);

  return (
    <Animated.View
      pointerEvents="none"
      accessibilityLiveRegion="polite"
      style={[
        styles.toast,
        {
          top: insets.top + space.sm,
          opacity: progress,
          transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [-16, 0] }) }],
        },
      ]}
    >
      <CircleCheck size={icon.md} color={colors.leaf} strokeWidth={icon.stroke} />
      <AppText variant="bodyStrong" style={styles.text}>
        {message}
      </AppText>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    left: space.lg,
    right: space.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingVertical: space.md,
    paddingHorizontal: space.lg,
    borderRadius: radius.card,
    backgroundColor: colors.surface,
    ...elevation.floating,
  },
  text: { flex: 1 },
});
