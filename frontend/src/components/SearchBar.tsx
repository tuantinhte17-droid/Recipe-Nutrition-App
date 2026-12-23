import { Search, X } from 'lucide-react-native';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { colors, fonts, icon, radius, space } from '@/theme';

interface Props {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
}

export function SearchBar({ value, onChangeText, placeholder = 'Tìm món, ví dụ “canh chua”' }: Props) {
  return (
    <View style={styles.wrap}>
      <Search size={icon.md} color={colors.inkMuted} strokeWidth={icon.stroke} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.inkMuted}
        style={styles.input}
        returnKeyType="search"
        autoCorrect={false}
        accessibilityLabel="Tìm món"
      />
      {value ? (
        <Pressable onPress={() => onChangeText('')} hitSlop={10} accessibilityLabel="Xóa nội dung tìm">
          <X size={icon.md} color={colors.inkSoft} strokeWidth={icon.stroke} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.line,
    borderRadius: radius.input,
    paddingHorizontal: 14,
  },
  input: {
    flex: 1,
    paddingVertical: space.md,
    fontFamily: fonts.regular,
    fontSize: 15,
    color: colors.ink,
  },
});
