import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { Easing, Keyframe } from 'react-native-reanimated';

import { curves } from '@6pm/theme';

import { useI18n } from '../../i18n/i18n';
import { haptics } from '../../ui/haptics';
import { Symbol } from '../../ui/icons/symbol';
import { PressScale } from '../../ui/primitives/press-scale';
import { useTheme } from '../../ui/theme/theme';
import { body } from '../../ui/type/fonts';

const screenIn = new Keyframe({
  0: { opacity: 0, transform: [{ translateY: 12 }, { scale: 0.985 }] },
  100: {
    opacity: 1,
    transform: [{ translateY: 0 }, { scale: 1 }],
    easing: Easing.bezier(...curves.enter),
  },
}).duration(350);

export function SettingsPage({
  title,
  gap = 22,
  scrollEnabled = true,
  children,
}: {
  readonly title: string;
  readonly gap?: number;
  readonly scrollEnabled?: boolean;
  readonly children: ReactNode;
}) {
  const safe = useSafeAreaInsets();
  const { palette } = useTheme();

  return (
    <View style={{
      flex: 1,
      paddingTop: safe.top,
      backgroundColor: palette.sheetSolid,
    }}>
      <SettingsPageTop title={title} />
      <ScrollView
        style={{ flex: 1 }}
        scrollEnabled={scrollEnabled}
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="never"
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
      >
        <Animated.View
          entering={screenIn}
          style={{
            paddingTop: 12,
            paddingHorizontal: 16,
            paddingBottom: safe.bottom + 24,
            gap,
          }}
        >
          {children}
        </Animated.View>
      </ScrollView>
    </View>
  );
}

export function SettingsPageTop({
  title,
}: {
  readonly title: string;
}) {
  const { t } = useI18n();
  const { palette } = useTheme();
  const router = useRouter();

  const close = () => {
    haptics.tap();
    if (router.canGoBack()) router.back();
    else router.replace('/settings');
  };

  return (
    <View style={{
      minHeight: 56,
      paddingHorizontal: 12,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      borderBottomWidth: 0.5,
      borderBottomColor: palette.hair,
    }}>
      <View style={{ width: 80, alignItems: 'flex-start' }}>
        <PressScale
          accessibilityRole="button"
          accessibilityLabel={t('settings.page.back')}
          onPress={close}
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
            size={26}
            color={palette.ink}
            style={{ transform: [{ rotate: '180deg' }] }}
          />
        </PressScale>
      </View>

      <Text
        accessibilityRole="header"
        numberOfLines={1}
        adjustsFontSizeToFit
        style={{
          ...body(18, 650),
          flex: 1,
          textAlign: 'center',
          color: palette.ink,
        }}
      >
        {title}
      </Text>

      <PressScale
        accessibilityRole="button"
        onPress={close}
        style={{
          width: 80,
          minHeight: 44,
          alignItems: 'flex-end',
          justifyContent: 'center',
        }}
      >
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          style={{ ...body(16, 650), color: palette.ink }}
        >
          {t('settings.page.save')}
        </Text>
      </PressScale>
    </View>
  );
}
