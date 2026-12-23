import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, space } from '@/theme';
import { AppText } from './AppText';

interface Props {
  icon: ReactNode;
  title: string;
  message: string;
  action?: ReactNode;
}

export function EmptyState({ icon, title, message, action }: Props) {
  return (
    <View style={styles.wrap}>
      {icon}
      <AppText variant="heading" color={colors.onBg} style={styles.title}>
        {title}
      </AppText>
      <AppText color={colors.onBgSoft} style={styles.message}>
        {message}
      </AppText>
      {action ? <View style={styles.action}>{action}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingVertical: space.xxxl, paddingHorizontal: space.xl },
  title: { marginTop: space.lg, textAlign: 'center' },
  message: { marginTop: space.xs, textAlign: 'center', maxWidth: 280 },
  action: { marginTop: space.xl, alignSelf: 'stretch' },
});
