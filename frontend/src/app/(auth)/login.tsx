import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { errorMessage } from '@/api/client';
import { AppText } from '@/components/AppText';
import { AuthForm, closeAuthModal } from '@/components/AuthForm';
import { Button } from '@/components/Button';
import { TextField } from '@/components/TextField';
import { useToast } from '@/components/Toast';
import { useAuth } from '@/context/AuthContext';
import { colors, space } from '@/theme';
import { callName } from '@/utils/format';

export default function LoginScreen() {
  const { signIn } = useAuth();
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    if (!email.trim() || !password) {
      setError('Nhập email và mật khẩu để đăng nhập.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const user = await signIn(email.trim(), password);
      closeAuthModal();
      toast(`Đăng nhập thành công. Chào ${callName(user.fullName)}!`);
    } catch (e) {
      setError(errorMessage(e));
      setSubmitting(false);
    }
  };

  return (
    <AuthForm title="Đăng nhập" subtitle="Để xem chi tiết món, lưu món yêu thích và thêm món của bạn." error={error}>
      <TextField
        label="Email"
        value={email}
        onChangeText={setEmail}
        placeholder="an@gmail.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="next"
      />
      <TextField
        label="Mật khẩu"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="current-password"
        textContentType="password"
        returnKeyType="go"
        onSubmitEditing={submit}
      />
      <Button label={submitting ? 'Đang đăng nhập…' : 'Đăng nhập'} onPress={submit} disabled={submitting} />
      <View style={styles.switchRow}>
        <AppText color={colors.onBgSoft}>Chưa có tài khoản?</AppText>
        <Button label="Tạo tài khoản" kind="secondary" onPress={() => router.replace('/register')} />
      </View>
    </AuthForm>
  );
}

const styles = StyleSheet.create({
  switchRow: { marginTop: space.lg, gap: space.sm },
});
