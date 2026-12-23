import { router } from 'expo-router';
import { X } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, icon, space } from '@/theme';
import { AppText } from './AppText';

interface Props {
  title: string;
  subtitle: string;
  error?: string | null;
  children: ReactNode;
}

/**
 * Đóng modal Đăng nhập / Đăng ký, quay về màn trước đó.
 * Không còn màn nào để quay lại (vd mở thẳng vào /login) → về trang chủ.
 * Nút X và lúc đăng nhập / đăng ký xong đều dùng hàm này.
 */
export function closeAuthModal() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

/** Khung chung cho màn Đăng nhập / Đăng ký (mở dạng modal). */
export function AuthForm({ title, subtitle, error, children }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + space.lg, paddingBottom: insets.bottom + space.xxl }]}
        keyboardShouldPersistTaps="handled"
      >
        <Pressable onPress={closeAuthModal} hitSlop={12} accessibilityLabel="Đóng" style={styles.close}>
          <X size={icon.lg} color={colors.onBg} strokeWidth={icon.stroke} />
        </Pressable>

        <AppText variant="title" color={colors.onBg} style={styles.title}>
          {title}
        </AppText>
        <AppText color={colors.onBgSoft}>{subtitle}</AppText>

        {error ? (
          <View style={styles.errorBox} accessibilityLiveRegion="polite">
            <AppText color={colors.chili}>{error}</AppText>
          </View>
        ) : null}

        <View style={styles.fields}>{children}</View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: space.xl },
  close: { alignSelf: 'flex-end', marginBottom: space.lg },
  title: { marginBottom: space.xs },
  errorBox: {
    marginTop: space.lg,
    padding: space.md,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.chili,
    backgroundColor: colors.surface,
  },
  fields: { marginTop: space.xl, gap: space.lg },
});
