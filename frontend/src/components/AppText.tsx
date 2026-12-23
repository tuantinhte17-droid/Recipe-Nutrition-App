import { Text, type TextProps } from 'react-native';
import { colors, type } from '@/theme';

type Variant = keyof typeof type;

interface Props extends TextProps {
  variant?: Variant;
  color?: string;
}

/** Text dùng font Be Vietnam Pro và thang chữ của theme. */
export function AppText({ variant = 'body', color = colors.ink, style, ...rest }: Props) {
  return <Text {...rest} style={[type[variant], { color }, style]} />;
}
