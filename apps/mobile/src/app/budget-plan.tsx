import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { useAnimatedRef } from 'react-native-reanimated';

import { useMoney } from '../data/money-provider';
import { haptics } from '../ui/haptics';
import { planRoutes } from '../features/plan/plan-routes';
import { BudgetPlanPage } from '../features/plan/budget-plan-page';
import { useI18n } from '../i18n/i18n';
import { Symbol } from '../ui/icons/symbol';
import { PressScale } from '../ui/primitives/press-scale';
import { useTheme } from '../ui/theme/theme';
import { body } from '../ui/type/fonts';

export default function BudgetPlan() {
  const router = useRouter();
  const { palette } = useTheme();
  const { t } = useI18n();
  const plan = useMoney().plan;
  const safe = useSafeAreaInsets();
  const scrollRef = useAnimatedRef<Animated.ScrollView>();

  return (
    <View style={{
      flex: 1,
      paddingTop: safe.top,
      backgroundColor: palette.sheetSolid,
    }}>
      <View style={{
        height: 56,
        paddingHorizontal: 16,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: palette.sheetSolid,
        borderBottomWidth: 0.5,
        borderBottomColor: palette.hair,
      }}>
        <PressScale
          accessibilityRole="button"
          accessibilityLabel={t('common.done')}
          onPress={() => {
            if (router.canGoBack()) router.back();
            else router.replace('/');
          }}
          style={{
            width: 44,
            height: 44,
            borderRadius: 22,
            backgroundColor: palette.chipBg,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Symbol
            name="chevron_right"
            size={24}
            color={palette.ink}
            style={{ transform: [{ rotate: '180deg' }] }}
          />
        </PressScale>

        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          style={{
            ...body(18, 650),
            flex: 1,
            textAlign: 'center',
            color: palette.ink,
          }}
        >
          {t('potsPlan.title')}
        </Text>

        <PressScale
          accessibilityRole="button"
          accessibilityLabel={t('potsPlan.tune')}
          onPress={() => {
            haptics.tap();
            router.push(
              plan?.incomes !== undefined
                ? planRoutes.reach
                : planRoutes.month
            );
          }}
          style={{
            width: 44,
            height: 44,
            borderRadius: 22,
            backgroundColor: palette.chipBg,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Symbol name="edit" size={22} color={palette.ink} />
        </PressScale>
      </View>

      <BudgetPlanPage scrollRef={scrollRef} />
    </View>
  );
}
