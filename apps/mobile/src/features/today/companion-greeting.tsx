import { Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { replanWorded, type DailyNumber } from '@6pm/domain';

import type { PlanSettings } from '../../data/plan-settings';
import { useI18n } from '../../i18n/i18n';
import { useMoneyFormat } from '../../money/use-money-format';
import { Companion } from '../../ui/companion/companion';
import { companionMood } from '../../ui/companion/companion-mood';
import { PressScale } from '../../ui/primitives/press-scale';
import { useCompanionLine } from '../wording/use-companion-line';
import { useFirstCatchCard } from './use-first-catch-card';
import { useClock } from '../../ui/theme/clock';
import { useTheme } from '../../ui/theme/theme';
import { display, leading } from '../../ui/type/fonts';
import {
  HEADING_BREAKS,
  headingWords,
} from '../../ui/type/word-fit-text';

type HomeEvent =
  | 'idle'
  | 'closedIdle'
  | 'late'
  | 'replan'
  | 'pastPlan'
  | 'paused'
  | 'seasonCountdown'
  | 'seasonHoliday';

type SaidEvent = HomeEvent | 'firstCatchWaiting';

export function CompanionGreeting({
  day,
  plan,
  event,
  spread,
  onPress,
  festival = '',
  say = null,
}: {
  readonly day: DailyNumber;
  readonly plan: PlanSettings;
  readonly event: HomeEvent;
  readonly spread?: {
    readonly name: string;
    readonly amount: number;
    readonly daily: number;
  } | null;
  readonly onPress: () => void;
  readonly festival?: string;
  readonly say?: string | null;
}) {
  const { palette, serious } = useTheme();
  const { t } = useI18n();
  const money = useMoneyFormat();
  const { hour } = useClock();

  const firstCatch = useFirstCatchCard();

  const waitingForCatch =
    firstCatch.reminder !== null &&
    firstCatch.nothingYet;

  const calm: HomeEvent =
    event === 'replan' &&
    !replanWorded(day, (amount) => money.short(amount))
      ? 'idle'
      : event;

  const said: SaidEvent =
    calm === 'idle' && waitingForCatch
      ? 'firstCatchWaiting'
      : calm;

  const told =
    said === 'idle' && spread ? spread : null;

  const sayNow =
    said === 'idle' && told === null ? say : null;

  const own = useCompanionLine(
    said === 'closedIdle' ? 'close' : 'today',
    'bubble',
    {
      enabled:
        !serious &&
        told === null &&
        sayNow === null &&
        (said === 'idle' || said === 'closedIdle'),
    },
  );

  if (serious) return null;

  const mood = companionMood({
    hour,
    serious,
    safe: day.safe,
    toast: false,
    closed: said === 'closedIdle',
  });

  const line = sayNow
    ? sayNow
    : told
      ? t(
          `companion.moneyInSpread.${told.name === '' ? 'plain' : plan.persona}` as 'companion.moneyInSpread.soft',
          {
            name: told.name,
            amount: money.short(told.amount),
            daily: money.short(told.daily),
          },
        )
      : said === 'seasonCountdown' ||
          said === 'seasonHoliday'
        ? t(
            `companion.${said}.${plan.persona}` as 'companion.seasonCountdown.soft',
            { festival },
          )
        : (own?.text ??
          t(
            `companion.${said}.${plan.persona}` as 'companion.replan.cheeky',
            {
              t: money.short(day.tomorrow),
              b: money.short(day.line),
            },
          ));

  return (
    <View
      pointerEvents="box-none"
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        paddingVertical: 4,
        width: '100%',
      }}
    >
      <PressScale
        onPress={onPress}
        accessibilityRole="button"
      >
        <Companion
          size={56}
          mood={mood}
        />
      </PressScale>

      {own === undefined &&
      told === null &&
      sayNow === null ? null : (
        <Animated.View
          entering={FadeInDown
            .delay(150)
            .duration(500)
            .springify()
            .damping(18)}
          style={{
            flex: 1,
            minWidth: 0,
          }}
        >
          <PressScale
            inScroll
            onPress={onPress}
            style={{
              paddingVertical: 12,
              paddingHorizontal: 14,
              borderTopLeftRadius: 18,
              borderTopRightRadius: 18,
              borderBottomRightRadius: 18,
              borderBottomLeftRadius: 6,
              backgroundColor: palette.bubbleBg,
              boxShadow:
                'inset 0 1px 0 rgba(255,255,255,.5), 0 4px 12px rgba(20,8,30,.14)',
            }}
          >
            <Text
              {...HEADING_BREAKS}
              style={{
                ...leading(
                  display(15, 500, -0.005),
                  20,
                ),
                color: palette.bubbleFg,
              }}
            >
              {headingWords(line)}
            </Text>
          </PressScale>
        </Animated.View>
      )}
    </View>
  );
}
