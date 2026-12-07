
import { useState } from 'react';
import {
  ActivityIndicator,
  Text,
  View,
} from 'react-native';
import Animated, {
  useReducedMotion,
} from 'react-native-reanimated';

import {
  configFor,
  lookById,
  type LookId,
} from '@6pm/theme';

import {
  useI18n,
  type I18n,
} from '../../i18n/i18n';

import type {
  CompanionForm,
  CompanionMood,
} from '../../ui/companion/companion-mood';

import { useDesignInsets } from '../../ui/layout/design-insets';
import { usePhoneColumn } from '../../ui/layout/phone-column';
import { SystemBars } from '../../ui/layout/system-bars';
import { useClock } from '../../ui/theme/clock';
import { body as textBody } from '../../ui/type/fonts';
import { haptics } from '../../ui/haptics';

import {
  useLookSettings,
  useLookSettingsStore,
} from '../looks/look-settings-provider';

import {
  useCompanionSettings,
  useCompanionSettingsStore,
} from '../companion/companion-settings-provider';

import {
  canUseLook,
  canUseCompanion,
  resolveLook,
  resolveCompanion,
} from '../purchases/entitlement';

import { useEntitlement } from '../purchases/purchases-provider';

import {
  CompanionLine,
  OnboardingCta,
  OnboardingHeader,
} from './onboarding-chrome';

import {
  pageExiting,
  stepEntering,
} from './onboarding-motion';

import { onboardingPalette } from './onboarding-palette';
import { OnboardingSky } from './onboarding-sky';

import { StepWelcome } from './step-welcome';
import { StepMoneyWays } from './step-money-ways';
import { StepEachPay } from './step-each-pay';
import { StepAsItComes } from './step-as-it-comes';
import { StepMoneyIn } from './step-money-in';
import { StepBills } from './step-bills';
import { StepLook } from './step-look';
import { StepCompanion } from './step-companion';

import { ordinalDay } from './step-parts';

import {
  WELCOME_STEP,
  MONEY_IN_STEP,
  BILLS_STEP,
  LOOK_STEP,
  COMPANION_STEP,
  LAST_STEP,
  useOnboarding,
  type Onboarding,
} from './use-onboarding';

/**
 * Preserve the original companion dialogue for income
 * and fixed bills.
 */
function stepLine(
  o: Onboarding,
  i18n: I18n,
): string | null {
  const { t } = i18n;

  switch (o.step) {
    case MONEY_IN_STEP:
      return moneyLine(o, i18n);

    case BILLS_STEP:
      return o.nav.index >= o.deck.length
        ? t('onboarding.line.billsDone')
        : o.bills.length
          ? t('onboarding.line.billsSoFar', {
              count: o.bills.length,
            })
          : t('onboarding.line.billsStart');

    default:
      return null;
  }
}

/**
 * Keep the original income dialogue and follow-up pages.
 */
function moneyLine(
  o: Onboarding,
  i18n: I18n,
): string {
  const { t } = i18n;

  switch (o.page) {
    case 'ways':
      return t(
        `onboarding.line.reach${Math.min(
          4,
          o.reach.ways.length,
        ) as 0 | 1 | 2 | 3 | 4}`,
      );

    case 'pay':
      return o.reach.every === 'twiceMonthly'
        ? t('onboarding.line.payTwice')
        : t(`onboarding.line.payDay${o.reach.weekday}`);

    case 'asItComes':
      return t('onboarding.line.landed');

    case 'salary':
      return o.payday.kind === 'varies'
        ? t('onboarding.line.paydayVaries')
        : o.payday.kind === 'lastDay'
          ? t('onboarding.line.paydayLast')
          : t('onboarding.line.paydayDay', {
              day: ordinalDay(i18n, o.payday.day),
            });
  }
}

function stepMood(o: Onboarding): CompanionMood {
  if (o.step === MONEY_IN_STEP) return 'think';

  if (
    o.step === BILLS_STEP &&
    o.nav.index >= o.deck.length
  ) {
    return 'happy';
  }

  return 'calm';
}

/**
 * The primary button for each step.
 */
function ctaFor(o: Onboarding, i18n: I18n) {
  const { t, language } = i18n;

  if (o.step === LAST_STEP) {
    return {
      label:
        language === 'vi'
          ? 'Bắt đầu sử dụng SpendMate'
          : 'Start using SpendMate',
      icon: 'arrow_forward',
    } as const;
  }

  if (
    o.step === BILLS_STEP &&
    o.nav.index < o.deck.length
  ) {
    return {
      label: o.bills.length
        ? t('onboarding.bills.allDone')
        : t('onboarding.bills.skipAll'),
      icon: 'arrow_forward',
    } as const;
  }

  return {
    label: t('onboarding.continue'),
    icon: 'arrow_forward',
  } as const;
}

/**
 * SpendMate onboarding.
 *
 * 1. Welcome
 * 2. Income
 * 3. Fixed bills
 * 4. Theme
 * 5. Companion
 */
export function OnboardingFlow({
  startStep = WELCOME_STEP,
}: {
  readonly startStep?: number;
}) {
  const o = useOnboarding(startStep);

  const i18n = useI18n();
  const reduceMotion = useReducedMotion();

  const { top, bottom, insets } = useDesignInsets();
  const column = usePhoneColumn();
  const { hour } = useClock();

  const pal = onboardingPalette(o.step);
  const cta = ctaFor(o, i18n);

  // Use the existing Max entitlement.
  const customer = useEntitlement();

  // Use the existing theme settings and persistence.
  const lookSettings = useLookSettings();
  const lookStore = useLookSettingsStore();

  // Use the existing companion settings and persistence.
  const companionSettings = useCompanionSettings();
  const companionStore = useCompanionSettingsStore();

  // Keep choices local until the corresponding step
  // is confirmed.
  const [selectedLook, setSelectedLook] =
    useState<LookId>(() => {
      const worn = resolveLook(
        lookSettings.look,
        customer,
      );

      return worn === 'golden' ||
        worn === 'monsoon' ||
        worn === 'neon'
        ? worn
        : 'golden';
    });

  const [selectedCompanion, setSelectedCompanion] =
    useState<CompanionForm>(() =>
      resolveCompanion(
        companionSettings,
        customer,
      ),
    );

  const [selectionError, setSelectionError] =
    useState(false);

  const allowedLook = (look: LookId) =>
    canUseLook(look, customer);

  const allowedCompanion = (form: CompanionForm) =>
    canUseCompanion(form, customer);

  const pickLook = (look: LookId) => {
    if (!allowedLook(look)) return;

    setSelectionError(false);

    if (selectedLook !== look) {
      haptics.tap();
      setSelectedLook(look);
    }
  };

  const pickCompanion = (form: CompanionForm) => {
    if (!allowedCompanion(form)) return;

    setSelectionError(false);

    if (selectedCompanion !== form) {
      haptics.tap();
      setSelectedCompanion(form);
    }
  };

  /**
   * Confirm the selected theme or companion using the
   * original settings stores.
   */
  const next = () => {
    if (o.leaving) return;

    setSelectionError(false);

    if (o.step === LOOK_STEP) {
      const saved = lookStore.setLook(
        selectedLook,
        allowedLook,
      );

      if (!saved) {
        setSelectionError(true);
        return;
      }
    }

    if (o.step === COMPANION_STEP) {
      if (!allowedCompanion(selectedCompanion)) {
        setSelectionError(true);
        return;
      }

      companionStore.choose(
        selectedCompanion,
        allowedCompanion,
      );

      // Do not change the app icon or its follow setting.
    }

    o.next();
  };

  /**
   * Skipping an appearance step keeps the existing
   * settings instead of saving an unconfirmed choice.
   */
  const skip = () => {
    if (o.leaving) return;

    setSelectionError(false);
    o.skip();
  };

  const back = () => {
    if (o.leaving) return;

    setSelectionError(false);
    o.back();
  };

  const line = stepLine(o, i18n);

  const content = (() => {
    switch (o.step) {
      case WELCOME_STEP:
        return (
          <StepWelcome
            pal={pal}
            onStart={() => o.go(MONEY_IN_STEP)}
          />
        );

      case MONEY_IN_STEP:
        switch (o.page) {
          case 'ways':
            return (
              <StepMoneyWays
                pal={pal}
                ways={o.reach.ways}
                onToggle={o.toggleWay}
              />
            );

          case 'pay':
            return (
              <StepEachPay
                pal={pal}
                answers={o.reach}
                today={o.today}
                onAmount={o.setPayAmount}
                onEvery={o.setEvery}
                onWeekday={o.setWeekday}
                onFortnightAfter={o.setFortnightAfter}
                onTwiceDays={o.setTwiceDays}
              />
            );

          case 'asItComes':
            return (
              <StepAsItComes
                pal={pal}
                lastFor={o.reach.lastFor}
                today={o.today}
                lastsTo={o.lastsTo}
                onLastFor={o.setLastFor}
              />
            );

          case 'salary':
            return (
              <StepMoneyIn
                pal={pal}
                income={o.income}
                payday={o.payday}
                dailyHint={o.dailyHint}
                guide={o.wheelGuide}
                onIncome={o.setIncome}
                onPayday={o.setPayday}
                onGuideDone={o.endWheelGuide}
              />
            );
        }

        return null;

      case BILLS_STEP:
        return (
          <StepBills
            pal={pal}
            deck={o.deck}
            bills={o.bills}
            answers={o.answers}
            nav={o.nav}
            onAnswers={o.setAnswers}
            onGo={o.billGo}
          />
        );

      case LOOK_STEP:
        return (
          <StepLook
            pal={pal}
            selected={selectedLook}
            hour={hour}
            getConfig={(look) =>
              configFor(
                lookById(look),
                lookSettings.config[look],
              )
            }
            canUse={allowedLook}
            onPick={pickLook}
          />
        );

      case COMPANION_STEP:
        return (
          <StepCompanion
            pal={pal}
            selected={selectedCompanion}
            canUse={allowedCompanion}
            onPick={pickCompanion}
          />
        );

      default:
        return null;
    }
  })();

  // Income follow-up pages retain their original
  // sideways transitions.
  const paged = o.step === MONEY_IN_STEP;

  // These screens provide their own entrance animation.
  const ownEntrance =
    o.step === WELCOME_STEP ||
    o.step === LOOK_STEP ||
    o.step === COMPANION_STEP;

  // Welcome already includes its own primary button.
  const ownButton = o.step === WELCOME_STEP;

  const showSkip =
    o.step === BILLS_STEP ||
    o.step === LOOK_STEP ||
    o.step === COMPANION_STEP;

  return (
    <View style={{ flex: 1 }}>
      <SystemBars dark={pal.dark} />

      <OnboardingSky
        step={o.step}
        safeTop={insets.top}
      />

      <View
        style={{
          flex: 1,
          width: column,
          alignSelf: 'center',
          paddingTop: top(60),
          paddingHorizontal: 20,
          paddingBottom: bottom(30),
        }}
      >
        <OnboardingHeader
          step={o.step}
          pal={pal}
          showSkip={showSkip && !o.leaving}
          onBack={back}
          onSkip={skip}
        />

        {line !== null ? (
          <CompanionLine
            step={o.step}
            line={line}
            mood={stepMood(o)}
            pal={pal}
            top={top(112)}
            {...(o.step === MONEY_IN_STEP
              ? { page: o.page }
              : {})}
          />
        ) : null}

        <Animated.View
          key={
            o.step === MONEY_IN_STEP
              ? `${o.step}:${o.page}`
              : o.step
          }
          {...(ownEntrance
            ? {}
            : {
                entering: stepEntering(
                  o.direction,
                  reduceMotion,
                ),
              })}
          {...(paged
            ? {
                exiting: pageExiting(
                  o.direction,
                  reduceMotion,
                ),
              }
            : {})}
          style={{
            flex: 1,
            minHeight: 0,
          }}
        >
          {content}
        </Animated.View>

        {selectionError ? (
          <Text
            accessibilityRole="alert"
            style={{
              ...textBody(13, 500),
              color: pal.ink,
              textAlign: 'center',
              marginBottom: 12,
            }}
          >
            {i18n.language === 'vi'
              ? 'Không thể lưu lựa chọn này. Vui lòng chọn lại.'
              : 'Unable to save this selection. Please try again.'}
          </Text>
        ) : null}

        {ownButton ? null : (
          <OnboardingCta
            label={cta.label}
            icon={cta.icon}
            hot={o.step === LAST_STEP}
            pal={pal}
            dim={
              o.leaving ||
              (o.step === MONEY_IN_STEP &&
                o.page === 'ways' &&
                o.reach.ways.length === 0)
            }
            onPress={next}
          />
        )}
      </View>

      {o.leaving ? (
        <View
          accessibilityViewIsModal
          style={{
            position: 'absolute',
            top: 0,
            right: 0,
            bottom: 0,
            left: 0,
            zIndex: 100,
            backgroundColor: 'rgba(20,15,30,.55)',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <View
            style={{
              backgroundColor: pal.cell,
              borderRadius: 24,
              paddingHorizontal: 30,
              paddingVertical: 24,
              alignItems: 'center',
              gap: 14,
            }}
          >
            <ActivityIndicator
              size="large"
              color={pal.accent}
            />

            <Text
              style={{
                ...textBody(16, 600),
                color: pal.ink,
                textAlign: 'center',
              }}
            >
              {i18n.language === 'vi'
                ? 'Đang chuẩn bị SpendMate…'
                : 'Getting SpendMate ready…'}
            </Text>
          </View>
        </View>
      ) : null}
    </View>
  );
}
