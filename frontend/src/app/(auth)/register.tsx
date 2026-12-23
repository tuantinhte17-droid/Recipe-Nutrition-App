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
import { isEmail } from '@/utils/validate';

export default function RegisterScreen() {
  const { register } = useAuth();
  const toast = useToast();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!fullName.trim()) errs.fullName = 'Nhập họ tên của bạn.';
    if (!isEmail(email)) errs.email = 'Email chưa đúng định dạng, ví dụ an@gmail.com';
    if (password.length < 6) errs.password = 'Mật khẩu cần ít nhất 6 ký tự.';
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const submit = async () => {
    if (!validate()) return;
    setSubmitting(true);
    setError(null);
    try {
      // Đăng ký xong server trả token luôn → vào thẳng app.
      const user = await register(fullName.trim(), email.trim(), password);
      closeAuthModal();
      toast(`Tạo tài khoản thành công. Chào mừng ${callName(user.fullName)}!`);
    } catch (e) {
      setError(errorMessage(e));
      setSubmitting(false);
    }
  };

  return (
    <AuthForm title="Tạo tài khoản" subtitle="Miễn phí, chỉ cần email và mật khẩu." error={error}>
      <TextField
        label="Họ tên"
        value={fullName}
        onChangeText={setFullName}
        placeholder="Nguyễn An"
        autoComplete="name"
        textContentType="name"
        error={fieldErrors.fullName}
      />
      <TextField
        label="Email"
        value={email}
        onChangeText={setEmail}
        placeholder="an@gmail.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        textContentType="emailAddress"
        error={fieldErrors.email}
      />
      <TextField
        label="Mật khẩu"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="new-password"
        textContentType="newPassword"
        placeholder="Ít nhất 6 ký tự"
        error={fieldErrors.password}
        onSubmitEditing={submit}
      />
      <Button label={submitting ? 'Đang tạo tài khoản…' : 'Tạo tài khoản'} onPress={submit} disabled={submitting} />
      <View style={styles.switchRow}>
        <AppText color={colors.onBgSoft}>Đã có tài khoản?</AppText>
        <Button label="Đăng nhập" kind="secondary" onPress={() => router.replace('/login')} />
      </View>
    </AuthForm>
  );
}

const styles = StyleSheet.create({
  switchRow: { marginTop: space.lg, gap: space.sm },
});
