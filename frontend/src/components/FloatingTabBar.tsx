/**
 * Thanh tab nổi màu trắng ở cuối màn hình (nổi trên nền lá chuối).
 * Tự vẽ thay cho thanh mặc định: thanh mặc định đặt icon trong khung cố định ~28 px,
 * nhét "viên" vàng kèm chữ vào đó sẽ tràn ra ngoài.
 */
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useEffect, useState } from 'react';
import { Keyboard, Platform, Pressable, StyleSheet, View } from 'react-native';
import { colors, elevation, fonts, icon, TAB_BAR_HEIGHT } from '@/theme';
import { AppText } from './AppText';

export function FloatingTabBar({ state, descriptors, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const keyboardVisible = useKeyboardVisible();
  // Bàn phím đang mở (vd ở form Thêm món): ẩn thanh tab để không đè lên ô nhập.
  if (keyboardVisible) return null;

  return (
    <View pointerEvents="box-none" style={[styles.wrap, { bottom: Math.max(insets.bottom, 12) }]}>
      <View style={styles.bar} accessibilityRole="tablist">
        {state.routes.map((route, index) => {
          const focused = index === state.index;
          const { options } = descriptors[route.key];
          const label = typeof options.title === 'string' ? options.title : route.name;
          const tint = focused ? colors.ink : colors.inkMuted;

          const onPress = () => {
            const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!focused && !event.defaultPrevented) navigateToTab(route.key);
          };

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              onLongPress={() => emitter.emit({ type: 'tabLongPress', target: route.key })}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={label}
              style={styles.item}
            >
              <View style={[styles.pill, focused && styles.pillOn]}>
                {options.tabBarIcon?.({ focused, color: tint, size: icon.md })}
                <AppText
                  variant="caption"
                  color={tint}
                  style={styles.label}
                  numberOfLines={1}
                  maxFontSizeMultiplier={1.2}
                >
                  {label}
                </AppText>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function useKeyboardVisible() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const show = Keyboard.addListener(showEvent, () => setVisible(true));
    const hide = Keyboard.addListener(hideEvent, () => setVisible(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  return visible;
}

const styles = StyleSheet.create({
  // Nổi trên nội dung: các màn trong tab đã chừa TAB_BAR_HEIGHT ở cuối danh sách.
  wrap: { position: 'absolute', left: 12, right: 12 },
  bar: {
    height: TAB_BAR_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    borderRadius: 24,
    backgroundColor: colors.surface,
    ...elevation.floating,
  },
  // Mỗi tab chiếm đúng 1/4 chiều ngang; minWidth 0 để chữ dài bị cắt "…" thay vì đẩy tràn.
  item: { flex: 1, minWidth: 0, height: '100%', alignItems: 'center', justifyContent: 'center' },
  pill: {
    alignSelf: 'stretch',
    alignItems: 'center',
    gap: 2,
    marginHorizontal: 2,
    paddingVertical: 7,
    paddingHorizontal: 4,
    borderRadius: 16,
  },
  pillOn: { backgroundColor: colors.turmeric },
  label: { fontSize: 11, lineHeight: 14, fontFamily: fonts.semibold },
});
