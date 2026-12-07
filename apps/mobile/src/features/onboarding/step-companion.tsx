
import { Text, View } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';

import { useI18n } from '../../i18n/i18n';
import { Companion } from '../../ui/companion/companion';
import type { CompanionForm } from '../../ui/companion/companion-mood';
import { BalancedText } from '../../ui/type/balanced-text';
import { body, display, leading } from '../../ui/type/fonts';
import { CompanionStrip } from '../settings/companion-strip';
import { popEntering, riseEntering } from './onboarding-motion';
import type { OnboardingPalette } from './onboarding-palette';

type StepCompanionProps = {
  readonly pal: OnboardingPalette;
  readonly selected: CompanionForm;
  readonly canUse: (form: CompanionForm) => boolean;
  readonly onPick: (form: CompanionForm) => void;
};

export function StepCompanion({
  pal,
  selected,
  canUse,
  onPick,
}: StepCompanionProps) {
  const { t, language } = useI18n();
  const reduceMotion = useReducedMotion();
  const vi = language === 'vi';

  return (
    <Animated.View
      entering={riseEntering(500, 0, reduceMotion)}
      style={{
        flex: 1,
        justifyContent: 'center',
        gap: 20,
      }}
    >
      <View style={{ gap: 10 }}>
        <BalancedText
          accessibilityRole="header"
          style={{
            ...leading(display(36, 600, -0.035), 40),
            color: pal.ink,
          }}
        >
          {vi
            ? 'Chọn bạn đồng hành'
            : 'Meet your companion'}
        </BalancedText>

        <Text
          style={{
            ...body(16, 500),
            color: pal.ink,
            opacity: 0.8,
          }}
        >
          {vi
            ? 'Cùng bạn quản lý chi tiêu mỗi ngày.'
            : 'A little friend for your everyday spending.'}
        </Text>
      </View>

      <View
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: 180,
          gap: 12,
        }}
      >
        <Animated.View
          key={selected}
          entering={popEntering(500, 0, reduceMotion)}
        >
          <Companion
            form={selected}
            mood="happy"
            size={150}
          />
        </Animated.View>

        <Text
          style={{
            ...body(18, 700),
            color: pal.ink,
            textAlign: 'center',
          }}
        >
          {t(`companions.name.${selected}`)}
        </Text>
      </View>

      <View
        style={{
          backgroundColor: pal.chipBg,
          borderRadius: 22,
          padding: 16,
          gap: 12,
        }}
      >
        <Text
          style={{
            ...body(14, 600),
            color: pal.ink,
          }}
        >
          {vi
            ? 'Bạn thích nhân vật nào?'
            : 'Choose your favourite'}
        </Text>

        <CompanionStrip
          worn={selected}
          locked={(form) => !canUse(form)}
          onPick={(form) => {
            if (canUse(form)) onPick(form);
          }}
        />
      </View>

      <Text
        style={{
          ...body(13, 500),
          color: pal.ink,
          opacity: 0.7,
          textAlign: 'center',
        }}
      >
        {vi
          ? 'Bạn luôn có thể đổi bạn đồng hành trong Cài đặt.'
          : 'You can change your companion anytime in Settings.'}
      </Text>
    </Animated.View>
  );
}
