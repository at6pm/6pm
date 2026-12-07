import { useRouter } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useMoney } from '../data/money-provider';
import { planRoutes } from '../features/plan/plan-routes';
import { useI18n } from '../i18n/i18n';
import { CategoryTile } from '../ui/category-tile';
import { haptics } from '../ui/haptics';
import { isSymbolName, Symbol } from '../ui/icons/symbol';
import { PressScale } from '../ui/primitives/press-scale';
import { useTheme } from '../ui/theme/theme';
import { body } from '../ui/type/fonts';
import { UndoHost } from '../ui/undo/undo-host';

export default function FixedBills() {
  const router = useRouter();
  const { palette } = useTheme();
  const { t } = useI18n();
  const safe = useSafeAreaInsets();
  const { bills } = useMoney();
  const rows = bills.filter((bill) => bill.archivedAt == null);

  const add = () => {
    haptics.tap();
    router.push(planRoutes.newBill);
  };

  const circle = {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: palette.chipBg,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  };

  return (
    <UndoHost lift={50}>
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
        borderBottomWidth: 0.5,
        borderBottomColor: palette.hair,
      }}>
        <PressScale
          accessibilityRole="button"
          accessibilityLabel={t('common.done')}
          style={circle}
          onPress={() => {
            haptics.tap();
            if (router.canGoBack()) router.back();
            else router.replace('/');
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
          {t('plan.fixedBills.title')}
        </Text>

        <PressScale
          accessibilityRole="button"
          accessibilityLabel={t('potsPlan.bills.add')}
          style={circle}
          onPress={add}
        >
          <Symbol name="add" size={24} color={palette.ink} />
        </PressScale>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          padding: 16,
          paddingBottom: safe.bottom + 24,
          gap: 16,
        }}
      >
        <View style={{
          backgroundColor: palette.cell,
          borderRadius: 26,
          overflow: 'hidden',
          paddingHorizontal: 14,
        }}>
          {rows.length === 0 ? (
            <Text style={{
              ...body(15),
              color: palette.inkSoft,
              textAlign: 'center',
              paddingVertical: 24,
            }}>
              {t('potsPlan.bills.none')}
            </Text>
          ) : rows.map((bill, index) => (
            <PressScale
              key={bill.id}
              accessibilityRole="button"
              accessibilityLabel={t('potsPlan.bills.edit', {
                name: bill.name,
              })}
              highlight
              onPress={() => {
                haptics.tap();
                router.push(planRoutes.bill(bill.id));
              }}
              style={{
                minHeight: 68,
                paddingVertical: 12,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 12,
                borderTopWidth: index === 0 ? 0 : 0.5,
                borderColor: palette.hair,
              }}
            >
              <CategoryTile
                icon={isSymbolName(bill.icon) ? bill.icon : 'receipt_long'}
                hue={bill.hue}
                size={42}
              />
              <Text style={{
                ...body(16, 600),
                color: palette.ink,
                flex: 1,
              }}>
                {bill.name}
              </Text>
              <Symbol
                name="chevron_right"
                size={20}
                color={palette.inkSoft}
              />
            </PressScale>
          ))}
        </View>

        <PressScale
          accessibilityRole="button"
          onPress={add}
          style={{
            minHeight: 56,
            borderRadius: 99,
            backgroundColor: palette.btnBg,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
          }}
        >
          <Symbol name="add" size={22} color={palette.btnFg} />
          <Text style={{ ...body(16, 650), color: palette.btnFg }}>
            {t('potsPlan.bills.add')}
          </Text>
        </PressScale>
      </ScrollView>

    </View>
    </UndoHost>
  );
}
