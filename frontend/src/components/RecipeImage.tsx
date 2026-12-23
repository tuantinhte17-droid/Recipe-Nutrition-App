import { Image } from 'expo-image';
import { Soup } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors } from '@/theme';

// Ảnh mẫu lấy từ Pexels / Unsplash (đã cắt sẵn 1080×810 = 4:3 qua tham số URL).
// Vẫn gửi User-Agent rõ ràng vì một số nơi (vd Wikimedia, nếu người dùng dán link từ đó)
// chặn (403) request mang User-Agent mặc định "okhttp/x.y" của Android.
const IMAGE_HEADERS = { 'User-Agent': 'RecipeNutritionApp/1.0 (React Native; student project)' };

// Nền ấm cho ảnh giữ chỗ, chọn theo id để mỗi món một màu cố định.
const PLACEHOLDER_TONES = ['#E9C58F', '#F3D6A2', '#D9B48A', '#E7CFA8', '#DDBF95'];

interface Props {
  uri: string | null;
  seed: number;
  style?: StyleProp<ViewStyle>;
  iconSize?: number;
}

/** Ảnh món ăn; nếu không có URL hoặc tải lỗi thì hiện ảnh giữ chỗ. */
export function RecipeImage({ uri, seed, style, iconSize = 32 }: Props) {
  const [failed, setFailed] = useState(false);
  const tone = PLACEHOLDER_TONES[seed % PLACEHOLDER_TONES.length];

  return (
    <View style={[styles.wrap, { backgroundColor: tone }, style]}>
      <Soup size={iconSize} color={colors.ink} strokeWidth={1.5} style={styles.icon} />
      {uri && !failed ? (
        <Image
          source={{ uri, headers: IMAGE_HEADERS }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={200}
          onError={() => setFailed(true)}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  icon: { opacity: 0.35 },
});
