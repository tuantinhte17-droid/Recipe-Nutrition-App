import { Tabs } from 'expo-router/js-tabs';
import { Heart, Plus, Soup, User } from 'lucide-react-native';
import { FloatingTabBar } from '@/components/FloatingTabBar';
import { colors, icon } from '@/theme';

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <FloatingTabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.bg } }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Món ăn',
          tabBarIcon: ({ color, size }) => <Soup size={size} color={color} strokeWidth={icon.stroke} />,
        }}
      />
      <Tabs.Screen
        name="favorites"
        options={{
          title: 'Yêu thích',
          tabBarIcon: ({ color, size }) => <Heart size={size} color={color} strokeWidth={icon.stroke} />,
        }}
      />
      <Tabs.Screen
        name="add"
        options={{
          title: 'Thêm món',
          tabBarIcon: ({ color, size }) => <Plus size={size} color={color} strokeWidth={icon.stroke} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Tôi',
          tabBarIcon: ({ color, size }) => <User size={size} color={color} strokeWidth={icon.stroke} />,
        }}
      />
    </Tabs>
  );
}
