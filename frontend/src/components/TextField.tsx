import { StyleSheet, TextInput, View, type StyleProp, type TextInputProps, type ViewStyle } from 'react-native';
import { colors, fonts, radius, space } from '@/theme';
import { AppText } from './AppText';

interface Props extends TextInputProps {
  /** Nhãn phía trên ô. Bỏ trống khi ô nằm trong một hàng đã có tiêu đề cột (nhớ truyền accessibilityLabel). */
  label?: string;
  error?: string;
  /** Viền đỏ nhưng không hiện dòng lỗi (lỗi được hiện chung ở chỗ khác). */
  invalid?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
}

export function TextField({ label, error, invalid, style, containerStyle, multiline, ...rest }: Props) {
  return (
    <View style={[styles.wrap, containerStyle]}>
      {label ? (
        <AppText variant="caption" color={colors.onBg} style={styles.label}>
          {label}
        </AppText>
      ) : null}
      <TextInput
        placeholderTextColor={colors.inkMuted}
        accessibilityLabel={label}
        multiline={multiline}
        {...rest}
        style={[styles.input, multiline && styles.multiline, error || invalid ? styles.inputError : null, style]}
      />
      {error ? (
        <AppText variant="caption" color={colors.dangerOnBg}>
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  label: { fontFamily: fonts.semibold },
  input: {
    borderWidth: 1.5,
    borderColor: colors.line,
    borderRadius: radius.input,
    backgroundColor: colors.surface,
    paddingHorizontal: 14,
    paddingVertical: space.md,
    fontFamily: fonts.regular,
    fontSize: 15,
    color: colors.ink,
  },
  multiline: { minHeight: 88, textAlignVertical: 'top', paddingTop: space.md },
  inputError: { borderColor: colors.chili },
});
