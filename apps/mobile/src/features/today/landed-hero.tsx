import { Text, View } from 'react-native';
import Animated, {
  FadeIn,
  FadeOut,
  LinearTransition,
  ReduceMotion,
} from 'react-native-reanimated';

import { addDays, type LocalDate } from '@6pm/domain';
import { incomeInk } from '@6pm/theme';

import { useI18n } from '../../i18n/i18n';
import { useMoneyFormat } from '../../money/use-money-format';
import { Symbol } from '../../ui/icons/symbol';
import { useTheme } from '../../ui/theme/theme';
import { OfferedChip } from '../sharing/offered-chip';
import { body, display, leading, tabular } from '../../ui/type/fonts';
import { HEADING_BREAKS, headingWords } from '../../ui/type/word-fit-text';
import type { CoverRuler } from '../plan/income-plan-view';

const dateOf = (day: LocalDate) => new Date(`${day}T12:00:00`);

export function DashedMeter({
  color,
}: {
  readonly color: string;
}) {
  return (
    <View
      style={{
        height: 6,
        borderRadius: 6,
        borderWidth: 1.5,
        borderStyle: 'dashed',
        borderColor: color,
      }}
    />
  );
}

export function NothingLandedHero({
  short,
  billsStillNeed,
  nextNeed,
}: {
  readonly short: boolean;
  readonly billsStillNeed: number;
  readonly nextNeed: {
    readonly name: string;
    readonly due: LocalDate;
  } | null;
}) {
  const { palette } = useTheme();
  const { t, weekdayDayShort } = useI18n();
  const money = useMoneyFormat();

  const track = palette.dark
    ? 'rgba(255,255,255,.32)'
    : 'rgba(27,30,46,.22)';

  return (
    <View
      style={{
        gap: 8,
        width: '100%',
      }}
    >
      <Text
        style={{
          ...body(15, 500),
          color: palette.inkSoft,
        }}
      >
        {t('today.safeToSpend')}
      </Text>

      <Text
        {...HEADING_BREAKS}
        numberOfLines={2}
        adjustsFontSizeToFit
        minimumFontScale={0.8}
        style={{
          ...leading(display(30, 500, -0.02), 36),
          color: palette.ink,
          width: '100%',
        }}
      >
        {headingWords(
          short
            ? t('income.today.billsFirst')
            : t('income.today.nothingLanded'),
        )}
      </Text>

      <View
        style={{
          gap: 6,
          paddingTop: 4,
          width: '100%',
        }}
      >
        <DashedMeter color={track} />

        {billsStillNeed > 0 || nextNeed ? (
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 8,
            }}
          >
            {billsStillNeed > 0 ? (
              <Text
                style={{
                  ...body(13.5, 500),
                  ...tabular,
                  color: palette.inkSoft,
                }}
              >
                {t('income.today.billsStillNeed', {
                  amount: money.short(billsStillNeed),
                })}
              </Text>
            ) : null}

            {nextNeed ? (
              <Text
                style={{
                  ...body(13.5, 500),
                  color: palette.inkSoft,
                }}
              >
                {t('income.today.byDate', {
                  name: nextNeed.name,
                  date: weekdayDayShort(dateOf(nextNeed.due)),
                })}
              </Text>
            ) : null}
          </View>
        ) : null}
      </View>
    </View>
  );
}

const closeUp = LinearTransition
  .duration(300)
  .reduceMotion(ReduceMotion.System);

export function CoverRulerLine({
  today,
  ruler,
  offer = [],
}: {
  readonly today: LocalDate;
  readonly ruler: CoverRuler;
  readonly offer?: readonly string[];
}) {
  const { palette } = useTheme();
  const { t, weekdayDayShort } = useI18n();

  const beyond = palette.dark
    ? incomeInk.rulerInHand.dark
    : incomeInk.rulerInHand.light;

  const ticks = Array.from(
    { length: ruler.covered },
    (_, k) => addDays(today, k),
  );

  return (
    <View style={{ gap: 6 }}>
      <View
        style={{
          flexDirection: 'row',
          height: 12,
          gap: ruler.covered > 60 ? 1 : 2,
        }}
      >
        {ticks.map((day, k) => (
          <Animated.View
            key={day}
            layout={closeUp}
            entering={FadeIn.duration(300).delay(k * 20)}
            exiting={FadeOut.duration(300)}
            style={{
              flex: 1,
              borderRadius: 1,
              backgroundColor:
                k < ruler.stretch ? palette.ink : beyond,
              opacity: k < ruler.stretch ? 1 : 0.7,
            }}
          />
        ))}
      </View>

      <View>
        <Text
          style={{
            ...body(13, 500),
            color: palette.inkSoft,
          }}
        >
          <Text
            style={{
              ...body(13, 700),
              color: palette.ink,
            }}
          >
            {t('income.today.covered', {
              count: ruler.covered,
            })}
          </Text>

          {t('income.today.coveredTo', {
            date: weekdayDayShort(dateOf(ruler.to)),
          })}
        </Text>

        <View
          style={{
            position: 'absolute',
            left: '100%',
            marginLeft: 6,
            top: -6,
          }}
        >
          <OfferedChip
            moments={offer}
            card="covered"
            of={today}
            size="small"
            label={t('shareCards.chip')}
          />
        </View>
      </View>
    </View>
  );
}

export function PaidTodayLine({
  next,
}: {
  readonly next: LocalDate;
}) {
  const { palette } = useTheme();
  const { t, weekdayDayShort } = useI18n();

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
      }}
    >
      <Symbol
        name="payments"
        size={16}
        color={palette.ink}
      />

      <Text
        style={{
          ...body(13, 500),
          color: palette.inkSoft,
        }}
      >
        <Text
          style={{
            ...body(13, 700),
            color: palette.ink,
          }}
        >
          {t('income.today.paidToday')}
        </Text>

        {t('income.today.nextPay', {
          date: weekdayDayShort(dateOf(next)),
        })}
      </Text>
    </View>
  );
}
