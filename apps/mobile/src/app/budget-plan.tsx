import { useRouter } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { useAnimatedRef } from 'react-native-reanimated';

import { BudgetPlanPage } from '../features/plan/budget-plan-page';
import { useI18n } from '../i18n/i18n';
import { useTheme } from '../ui/theme/theme';

export default function BudgetPlan() {
  const router = useRouter();
  const { palette } = useTheme();
  const { language } = useI18n();
  const safe = useSafeAreaInsets();
  const scrollRef = useAnimatedRef<Animated.ScrollView>();

  return (
    <View style={{ flex: 1, backgroundColor: palette.sheet }}>
      <View style={{
        position: 'absolute',
        top: safe.top,
        left: 0,
        right: 0,
        zIndex: 10,
        height: 54,
        paddingHorizontal: 16,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: palette.sheet,
      }}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Text style={{ color: palette.ink, fontSize: 28 }}>‹</Text>
        </Pressable>
        <Text style={{
          flex: 1,
          textAlign: 'center',
          fontSize: 17,
          fontWeight: '600',
          color: palette.ink,
        }}>
          {language === 'vi' ? 'Quản lý kế hoạch' : 'Budget plan'}
        </Text>
        <View style={{ width: 20 }} />
      </View>
      <BudgetPlanPage scrollRef={scrollRef} />
    </View>
  );
}
