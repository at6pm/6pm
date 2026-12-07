
import { lookById, type LookConfig, type LookId } from '@6pm/theme';
import { useState } from 'react';
import { Text, View } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';

import { useI18n } from '../../i18n/i18n';
import { PressScale } from '../../ui/primitives/press-scale';
import { BalancedText } from '../../ui/type/balanced-text';
import { body, display, leading } from '../../ui/type/fonts';
import { LookSkyPreview } from '../looks/look-sky-preview';
import { riseEntering } from './onboarding-motion';
import type { OnboardingPalette } from './onboarding-palette';

export const ONBOARDING_LOOKS = [
  'golden',
  'monsoon',
  'neon',
] as const satisfies readonly LookId[];

type StepLookProps = {
  readonly pal: OnboardingPalette;
  readonly selected: LookId;
  readonly hour: number;
  readonly getConfig: (look: LookId) => LookConfig;
  readonly canUse: (look: LookId) => boolean;
  readonly onPick: (look: LookId) => void;
};

export function StepLook({
  pal,
  selected,
  hour,
  getConfig,
  canUse,
  onPick,
}: StepLookProps) {
  const { language } = useI18n();
  const reduceMotion = useReducedMotion();
  const [contentWidth, setContentWidth] = useState(0);

  const vi = language === 'vi';

  const cardWidth = Math.max(
    0,
    Math.floor((Math.min(contentWidth, 440) - 16) / 3),
  );

  const previewWidth = Math.max(1, cardWidth - 10);
  const previewHeight = Math.round(previewWidth * 1.65);

  return (
    <Animated.View
      entering={riseEntering(500, 0, reduceMotion)}
      style={{
        flex: 1,
        justifyContent: 'center',
        gap: 24,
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
            ? 'Chọn giao diện yêu thích'
            : 'Make it yours'}
        </BalancedText>

        <Text
          style={{
            ...body(16, 500),
            color: pal.ink,
            opacity: 0.8,
          }}
        >
          {vi
            ? 'Một chút màu sắc cho mỗi ngày.'
            : 'A little colour for every day.'}
        </Text>
      </View>

      <View
        onLayout={(event) => {
          setContentWidth(event.nativeEvent.layout.width);
        }}
        style={{
          flexDirection: 'row',
          justifyContent: 'center',
          gap: 8,
        }}
      >
        {cardWidth > 10
          ? ONBOARDING_LOOKS.map((look, index) => {
              const active = selected === look;
              const allowed = canUse(look);
              const definition = lookById(look);

              return (
                <Animated.View
                  key={look}
                  entering={riseEntering(
                    450,
                    index * 100,
                    reduceMotion,
                  )}
                  style={{ width: cardWidth }}
                >
                  <PressScale
                    scaleTo={0.97}
                    onPress={() => {
                      if (allowed) onPick(look);
                    }}
                    accessibilityRole="radio"
                    accessibilityLabel={definition.name}
                    accessibilityState={{
                      checked: active,
                      disabled: !allowed,
                    }}
                    style={{
                      gap: 10,
                      opacity: allowed ? 1 : 0.55,
                    }}
                  >
                    <View
                      style={{
                        borderRadius: 20,
                        borderWidth: 2,
                        borderColor: active
                          ? pal.btnBg
                          : 'transparent',
                        padding: 3,
                      }}
                    >
                      <View
                        style={{
                          borderRadius: 15,
                          overflow: 'hidden',
                          height: previewHeight,
                        }}
                      >
                        <LookSkyPreview
                          look={look}
                          hour={hour}
                          config={getConfig(look)}
                          width={previewWidth}
                          height={previewHeight}
                          running={active}
                        />

                        {active ? (
                          <View
                            style={{
                              position: 'absolute',
                              top: 8,
                              right: 8,
                              width: 25,
                              height: 25,
                              borderRadius: 13,
                              backgroundColor: pal.btnBg,
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            <Text
                              style={{
                                ...body(15, 700),
                                color: pal.btnFg,
                              }}
                            >
                              ✓
                            </Text>
                          </View>
                        ) : null}
                      </View>
                    </View>

                    <Text
                      numberOfLines={2}
                      style={{
                        ...body(13, active ? 700 : 500),
                        color: pal.ink,
                        opacity: active ? 1 : 0.75,
                        textAlign: 'center',
                      }}
                    >
                      {definition.name}
                    </Text>

                    {!allowed ? (
                      <Text
                        style={{
                          ...body(11, 600),
                          color: pal.ink,
                          opacity: 0.7,
                          textAlign: 'center',
                        }}
                      >
                        Max
                      </Text>
                    ) : null}
                  </PressScale>
                </Animated.View>
              );
            })
          : null}
      </View>

      <View
        style={{
          borderRadius: 18,
          borderWidth: 1,
          borderColor: pal.ink,
          padding: 16,
          gap: 6,
        }}
      >
        <Text
          style={{
            ...body(15, 700),
            color: pal.ink,
            textAlign: 'center',
          }}
        >
          {vi
            ? '11 giao diện độc đáo'
            : '11 unique looks'}
        </Text>

        <Text
          style={{
            ...body(13, 500),
            color: pal.ink,
            opacity: 0.75,
            textAlign: 'center',
          }}
        >
          {vi
            ? 'Bạn có thể khám phá và thay đổi giao diện bất cứ lúc nào trong Cài đặt.'
            : 'Explore and change your look anytime in Settings.'}
        </Text>
      </View>
    </Animated.View>
  );
}
