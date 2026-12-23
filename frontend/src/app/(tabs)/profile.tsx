import { WifiOff } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { errorMessage } from '@/api/client';
import { API_URL } from '@/api/config';
import { authApi } from '@/api/endpoints';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { SignInRequired } from '@/components/QueryStates';
import { TextField } from '@/components/TextField';
import { useToast } from '@/components/Toast';
import { useAuth } from '@/context/AuthContext';
import { colors, fonts, radius, space, TAB_BAR_HEIGHT } from '@/theme';
import type { User } from '@/types';
import { isEmail } from '@/utils/validate';

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { status, user, signOut } = useAuth();
  const toast = useToast();
  const [editing, setEditing] = useState(false);

  const confirmSignOut = () =>
    Alert.alert('Đăng xuất?', 'Bạn sẽ quay về chế độ khách.', [
      { text: 'Hủy', style: 'cancel' },
      { text: 'Đăng xuất', style: 'destructive', onPress: () => void signOut().then(() => toast('Đã đăng xuất.')) },
    ]);

  const signOutButton = <Button label="Đăng xuất" kind="danger" onPress={confirmSignOut} style={styles.signOutBtn} />;

  let body;
  if (status !== 'signedIn') {
    body = (
      <SignInRequired message="Bạn đang xem ở chế độ khách. Đăng nhập để lưu món yêu thích và thêm món của riêng bạn." />
    );
  } else if (!user) {
    body = (
      <>
        <UserUnavailable />
        {signOutButton}
      </>
    );
  } else if (editing) {
    body = (
      <EditProfileForm
        user={user}
        onCancel={() => setEditing(false)}
        onSaved={(changed) => {
          setEditing(false);
          if (changed) toast('Đã lưu thay đổi.');
        }}
      />
    );
  } else {
    body = (
      <>
        <View style={styles.card}>
          <View style={styles.avatar}>
            <AppText style={styles.avatarText}>{user.fullName.trim().charAt(0).toUpperCase()}</AppText>
          </View>
          <View style={styles.cardText}>
            <AppText variant="heading" numberOfLines={1}>
              {user.fullName}
            </AppText>
            <AppText color={colors.inkSoft} numberOfLines={1}>
              {user.email}
            </AppText>
          </View>
        </View>
        <Button
          label="Sửa thông tin"
          kind="secondary"
          onPress={() => setEditing(true)}
          style={styles.editBtn}
        />
        {signOutButton}
      </>
    );
  }

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + space.lg, paddingBottom: TAB_BAR_HEIGHT + insets.bottom + space.xxl },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <AppText variant="title" color={colors.onBg}>
          Tài khoản
        </AppText>
        {body}
        <AppText variant="caption" color={colors.onBgMuted} style={styles.server}>
          Máy chủ: {API_URL}
        </AppText>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

/** Có token nhưng chưa lấy được hồ sơ (mở app lúc mất mạng / server tắt). */
function UserUnavailable() {
  const { reloadUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<unknown>(null);

  const retry = async () => {
    setLoading(true);
    setError(null);
    try {
      await reloadUser();
    } catch (e) {
      setError(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <EmptyState
      icon={<WifiOff size={40} color={colors.onBgMuted} strokeWidth={1.5} />}
      title="Chưa tải được thông tin tài khoản"
      message={error ? errorMessage(error) : 'Bạn vẫn đang đăng nhập. Kiểm tra kết nối mạng rồi thử lại.'}
      action={<Button label={loading ? 'Đang tải…' : 'Thử lại'} kind="secondary" onPress={retry} disabled={loading} />}
    />
  );
}

function EditProfileForm({
  user,
  onCancel,
  onSaved,
}: {
  user: User;
  onCancel: () => void;
  /** changed = false khi người dùng bấm Lưu mà không đổi gì. */
  onSaved: (changed: boolean) => void;
}) {
  const { setUser } = useAuth();
  const [fullName, setFullName] = useState(user.fullName);
  const [email, setEmail] = useState(user.email);
  const [fieldErrors, setFieldErrors] = useState<{ fullName?: string; email?: string }>({});
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    const name = fullName.trim();
    const mail = email.trim().toLowerCase(); // server cũng lưu email chữ thường
    const errs: typeof fieldErrors = {};
    if (!name) errs.fullName = 'Nhập họ tên của bạn.';
    else if (name.length > 100) errs.fullName = 'Họ tên tối đa 100 ký tự.';
    if (!isEmail(mail)) errs.email = 'Email chưa đúng định dạng, ví dụ an@gmail.com';
    else if (mail.length > 150) errs.email = 'Email tối đa 150 ký tự.';
    setFieldErrors(errs);
    if (errs.fullName || errs.email) return;

    // Chỉ gửi trường thật sự đổi.
    const changes: { fullName?: string; email?: string } = {};
    if (name !== user.fullName) changes.fullName = name;
    if (mail !== user.email.toLowerCase()) changes.email = mail;
    if (!changes.fullName && !changes.email) {
      onSaved(false);
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      setUser(await authApi.updateMe(changes));
      onSaved(true);
    } catch (e) {
      setError(errorMessage(e)); // vd 409 "Email đã được sử dụng..."
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.form}>
      {error ? (
        <View style={styles.errorBox} accessibilityLiveRegion="polite">
          <AppText color={colors.chili}>{error}</AppText>
        </View>
      ) : null}
      <TextField
        label="Họ tên"
        value={fullName}
        onChangeText={setFullName}
        autoComplete="name"
        textContentType="name"
        maxLength={100}
        error={fieldErrors.fullName}
      />
      <TextField
        label="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        textContentType="emailAddress"
        maxLength={150}
        error={fieldErrors.email}
        returnKeyType="done"
        onSubmitEditing={submit}
      />
      <Button label={submitting ? 'Đang lưu…' : 'Lưu thay đổi'} onPress={submit} disabled={submitting} />
      <Button label="Hủy" kind="secondary" onPress={onCancel} disabled={submitting} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: space.xl - 4 },
  card: {
    marginTop: space.xl,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.lg,
    padding: space.lg,
    borderRadius: radius.card,
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: radius.pill,
    backgroundColor: colors.turmeric,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontFamily: fonts.black, fontSize: 22, lineHeight: 28 },
  cardText: { flex: 1, minWidth: 0 },
  editBtn: { marginTop: space.lg },
  form: { marginTop: space.xl, gap: space.lg },
  errorBox: {
    padding: space.md,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.chili,
    backgroundColor: colors.surface,
  },
  signOutBtn: { marginTop: space.xl },
  server: { marginTop: space.xxl, textAlign: 'center' },
});
