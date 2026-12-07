
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';

import { isSelfRunningSource } from '@6pm/domain';

import { readFirstCatch } from '../../data/first-catch';
import { useMoneyStore } from '../../data/money-provider';
import { readWallets } from '../../data/onboarding';
import { useI18n } from '../../i18n/i18n';
import { useHomeCurrency } from '../../money/use-money-format';
import { haptics } from '../../ui/haptics';
import { Symbol } from '../../ui/icons/symbol';
import { useDesignInsets } from '../../ui/layout/design-insets';
import { usePhoneColumn } from '../../ui/layout/phone-column';
import { SystemBars } from '../../ui/layout/system-bars';
import { PressScale } from '../../ui/primitives/press-scale';
import { openAlertAccess, useAlertAccess } from '../capture-guide/alert-access';
import { useCaptureHealth } from '../capture-guide/use-capture-health';
import { useAlertsProven } from '../capture/alerts-proven';
import { testAlertAvailable } from '../capture/use-test-alert';
import { useAiMode } from '../privacy/use-ai-mode';
import { noteFirstCatchSeen } from '../rating/today-arrival';
import { nativeReach } from '../surfaces/native-reach';
import {
  catchWaysFor,
  listenWaysOf,
  setupCardsOf,
  type CatchWay,
  type ListenWay,
} from '../onboarding/catch-ways';
import { FirstCatchListen } from '../onboarding/first-catch-listen';
import { ownBankOf, tryWay } from '../onboarding/first-catch-try';
import { onboardingPalette } from '../onboarding/onboarding-palette';
import { OnboardingSky } from '../onboarding/onboarding-sky';
import { useFirstCatch } from '../onboarding/use-first-catch';

/**
 * First Catch is now a standalone setup screen.
 * Keep the dusk appearance without depending on
 * the removed onboarding catch step.
 */
const FIRST_CATCH_SKY_STEP = 4;

/**
 * "Set it up" or "Check it" from Today's reminder.
 * Preserve the original automatic capture setup,
 * receipt preview and navigation.
 */
export function FirstCatchScreen() {
  const router = useRouter();
  const { t } = useI18n();
  const store = useMoneyStore();
  const aiMode = useAiMode();
  const alertAccess = useAlertAccess();
  const { top, bottom, insets } = useDesignInsets();

  const column = usePhoneColumn();
  const pal = onboardingPalette(FIRST_CATCH_SKY_STEP);

  const since = useRef(new Date().toISOString());

  const [setUp, setSetUp] =
    useState<readonly CatchWay[]>([]);

  const [walked, setWalked] =
    useState<ListenWay | null>(null);

  const [bankId, setBankId] =
    useState<string | null>(null);

  const listen = useFirstCatch(true, since.current);

  const catchWays = catchWaysFor(
    useHomeCurrency(),
    aiMode,
    nativeReach,
  );

  const ranBefore = useCaptureHealth()
    .filter(
      (row) =>
        row.state.kind === 'caught' ||
        row.state.kind === 'quiet',
    )
    .map((row) => row.way)
    .filter(
      (way): way is 'alerts' | 'wallet' =>
        way === 'alerts' || way === 'wallet',
    );

  // A test alert from the iPhone Shortcut also
  // confirms that bank alerts are set up.
  const alertsProven =
    useAlertsProven() && alertAccess === null;

  const ways = listenWaysOf(catchWays, [
    ...setUp,
    ...ranBefore,
    ...(alertAccess === true || alertsProven
      ? (['alerts'] as const)
      : []),
  ]);

  const setupWays = setupCardsOf(
    catchWays,
    ways,
    alertAccess,
    nativeReach.alertListener,
  );

  useEffect(() => {
    void (async () => {
      const kept = await readFirstCatch(store.db);

      setSetUp((kept?.ways ?? []) as CatchWay[]);

      setBankId(
        ownBankOf(await readWallets(store)),
      );
    })().catch(() => undefined);
  }, [store]);

  const close = () => {
    haptics.tap();

    if (
      listen.caught &&
      isSelfRunningSource(listen.caught.source)
    ) {
      noteFirstCatchSeen();
    }

    router.back();
  };

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: pal.sky[0],
      }}
    >
      <SystemBars dark />

      <OnboardingSky
        step={FIRST_CATCH_SKY_STEP}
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
        <View
          style={{
            minHeight: 44,
            flexDirection: 'row',
            alignItems: 'center',
          }}
        >
          <PressScale
            scaleTo={0.92}
            onPress={close}
            accessibilityRole="button"
            accessibilityLabel={t('onboarding.back')}
            style={{
              width: 44,
              height: 44,
              borderRadius: 22,
              backgroundColor: pal.cell,
              boxShadow: pal.cardShadow,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Symbol
              name="arrow_back"
              size={22}
              color={pal.ink}
            />
          </PressScale>
        </View>

        <FirstCatchListen
          pal={pal}
          ways={ways}
          setupWays={setupWays}
          walked={walked}
          listen={listen}
          bankId={bankId}
          access={nativeReach.alertListener}
          onTry={(way) => {
            setWalked(way);

            tryWay(
              way,
              bankId,
              testAlertAvailable,
            );
          }}
          onFix={(way) => {
            haptics.tap();

            if (
              way === 'alerts' &&
              nativeReach.alertListener
            ) {
              openAlertAccess();
            } else {
              router.push({
                pathname: '/capture-guide',
                params: { source: way },
              });
            }
          }}
          onLater={close}
          onContinue={close}
        />
      </View>
    </View>
  );
}
