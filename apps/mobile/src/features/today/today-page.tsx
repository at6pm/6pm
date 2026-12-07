import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, {
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  type AnimatedRef,
} from 'react-native-reanimated';
import type { DailyNumber } from '@6pm/domain';
import { useMoney, useMoneyActions } from '../../data/money-provider';
import { useI18n } from '../../i18n/i18n';
import { useClock } from '../../ui/theme/clock';
import { useOfferUndo } from '../../ui/undo/undo-host';
import { useTheme } from '../../ui/theme/theme';
import { useRunAction } from '../companion/use-run-action';
import { useParkedClose } from '../close/close-session';
import { useHomePageShown } from '../home/home-page';
import { useHomePageScroll, useHomeScroll } from '../home/home-scroll';
import { PullDetector, useOverscrollPull } from '../home/overscroll-pull';
import { CompanionGreeting } from './companion-greeting';
import { AlertsPausedCard } from './alerts-paused-card';
import { FirstCatchCard } from './first-catch-card';
import { PullToAdd, usePullToAdd } from './pull-to-add';
import { TodayHero } from './today-hero';
import { TodayList } from './today-list';
import { spreadYesterdayOf, todayView } from './today-view';
import { useSpendLabels } from './use-spend-rows';
import { useOpenAsk, useOpenSpend } from '../duo/spread-pane';
import { useTryingOn } from '../looks/look-settings-provider';
import { JarShelf } from '../pots/shelf';
import { YearOnToday } from '../sharing/year-on-today';
import { OwedRow } from '../owed/owed-row';
import { NewYearOfferCard } from '../pots/new-year-offer-card';
import { useNewYear } from '../pots/use-new-year';
import { HoaMai } from './hoa-mai';
import { AskReachCard, useAskReach } from './ask-reach-card';
import { useIncomeToday } from './income-today';
import { workTodayOf } from '../work/work-today';
import { requestWorkDiary } from '../work/work-diary-request';
import { GOT_PAID, MoneyCameInCard } from './money-came-in-card';
import { useFirstCatchRating } from '../rating/use-first-catch-rating';

export function TodayPage({
  day,
  scrollRef,
  onSettings,
  onQuickAdd,
  onOpenDiary,
}: {
  readonly day: DailyNumber;
  readonly scrollRef: AnimatedRef<Animated.ScrollView>;
  readonly onSettings: () => void;
  readonly onQuickAdd: () => void;
  readonly onOpenDiary?: () => void;
}) {
  const { palette } = useTheme();
  const router = useRouter();
  const openSpend = useOpenSpend();
  const openAsk = useOpenAsk();
  const { closeHour } = useClock();
  const snap = useMoney();
  const actions = useMoneyActions();
  const run = useRunAction();
  const offerUndo = useOfferUndo();
  const { t } = useI18n();
  const parked = useParkedClose(snap.today);
  const season = useNewYear();
  const { pulling, leave } = usePullToAdd(onQuickAdd);
  const onScroll = useHomePageScroll('today', pulling);
  const overscroll = useOverscrollPull('today', pulling);
  const shown = useHomePageShown();
  const view = todayView(snap, closeHour, day.spent, useSpendLabels());
  const income = useIncomeToday(snap, day);
  const work = workTodayOf(snap);
  const ask = useAskReach();
  const spreadYesterday = spreadYesterdayOf(snap);

  useFirstCatchRating();

  const { y } = useHomeScroll();

  const parallax = useAnimatedStyle(() => ({
    transformOrigin: '50% 100%',
    opacity: Math.max(0, Math.min(1, 1 - y.value / 300)),
    transform: [
      { translateY: y.value * 0.5 },
      { scale: 1 - Math.min(y.value, 320) / 3200 },
    ],
  }));

  const trying = useTryingOn();
  const sheetShown = useSharedValue(trying ? 0 : 1);

  useEffect(() => {
    sheetShown.set(
      withTiming(trying ? 0 : 1, {
        duration: trying ? 150 : 300,
        reduceMotion: ReduceMotion.System,
      }),
    );
  }, [trying, sheetShown]);

  const sheetFade = useAnimatedStyle(() => ({
    opacity: sheetShown.get(),
  }));

  return (
    <View style={{ flex: 1 }}>
      <PullDetector gesture={overscroll.gesture}>
        <Animated.ScrollView
          ref={scrollRef}
          onScroll={onScroll}
          scrollEventThrottle={16}
          scrollsToTop={shown}
          contentInsetAdjustmentBehavior="never"
          showsVerticalScrollIndicator={false}
          overScrollMode="never"
          style={overscroll.style}
        >
          <Animated.View style={parallax}>
            <TodayHero
              day={day}
              onSettings={onSettings}
              onQuickAdd={onQuickAdd}
              empty={income.empty}
              under={income.under}
            />
          </Animated.View>

          <Animated.View
            style={[
              {
                minHeight: 400,
                borderTopLeftRadius: 24,
                borderTopRightRadius: 24,
                backgroundColor: palette.sheet,
                boxShadow: 'inset 0 1px 0 rgba(255,255,255,.06)',
                paddingTop: 16,
                paddingHorizontal: 16,
                paddingBottom: 110,
                gap: 12,
              },
              sheetFade,
            ]}
          >
            <HoaMai />

            {snap.plan ? (
              <CompanionGreeting
                day={day}
                plan={snap.plan}
                spread={spreadYesterday}
                event={
                  view.moment === 'closed'
                    ? 'closedIdle'
                    : parked
                      ? 'paused'
                      : view.moment === 'late'
                        ? 'late'
                        : income.empty === null &&
                            day.overspent &&
                            day.spent > 0
                          ? 'pastPlan'
                          : income.empty === null && day.safe < 0
                            ? 'replan'
                            : season.day?.kind === 'countdown'
                              ? 'seasonCountdown'
                              : season.day?.kind === 'holiday'
                                ? 'seasonHoliday'
                                : 'idle'
                }
                festival={season.festival}
                say={
                  income.say ??
                  (ask.shown ? t('companion.income.askReach') : null)
                }
                onPress={() => openAsk()}
              />
            ) : null}

            <View
              style={{
                flexDirection: 'row',
                gap: 10,
              }}
            >
              {([
                {
                  label: 'Thêm thu',
                  icon: '+',
                  color: '#22a06b',
                  route: '/quick-add?face=in',
                },
                {
                  label: 'Thêm chi',
                  icon: '−',
                  color: '#e05a5a',
                  route: '/quick-add?face=out',
                },
                {
                  label: 'Chụp ảnh',
                  icon: 'camera',
                  color: '#528bd5',
                  route: '/scan',
                },
              ] as const).map((item) => (
                <Pressable
                  key={item.label}
                  accessibilityRole="button"
                  accessibilityLabel={item.label}
                  onPress={() => router.push(item.route)}
                  style={({ pressed }) => ({
                    flex: 1,
                    minHeight: 80,
                    backgroundColor: palette.cell,
                    borderRadius: 16,
                    paddingVertical: 12,
                    paddingHorizontal: 4,
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6,
                    opacity: pressed ? 0.7 : 1,
                  })}
                >
                  <View
                    style={{
                      height: 30,
                      justifyContent: 'center',
                      alignItems: 'center',
                    }}
                  >
                    {item.icon === 'camera' ? (
                      <View
                        style={{
                          width: 26,
                          height: 20,
                          borderWidth: 2,
                          borderColor: item.color,
                          borderRadius: 5,
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <View
                          style={{
                            position: 'absolute',
                            top: -5,
                            left: 6,
                            width: 10,
                            height: 5,
                            backgroundColor: item.color,
                            borderTopLeftRadius: 2,
                            borderTopRightRadius: 2,
                          }}
                        />
                        <View
                          style={{
                            width: 10,
                            height: 10,
                            borderWidth: 2,
                            borderColor: item.color,
                            borderRadius: 5,
                          }}
                        />
                      </View>
                    ) : (
                      <Text
                        style={{
                          fontSize: 28,
                          fontWeight: '700',
                          color: item.color,
                        }}
                      >
                        {item.icon}
                      </Text>
                    )}
                  </View>

                  <Text
                    style={{
                      fontSize: 13,
                      fontWeight: '600',
                      color: palette.ink,
                    }}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              ))}
            </View>

            {income.gotPaid ? (
              <MoneyCameInCard
                bg={palette.cell}
                ink={palette.ink}
                inkSoft={palette.inkSoft}
                shadow={palette.cardShadow}
                onGotPaid={() => router.push(GOT_PAID)}
              />
            ) : null}

            <AlertsPausedCard />
            <FirstCatchCard />
            <NewYearOfferCard />
            <YearOnToday />

            {ask.shown ? (
              <AskReachCard onPutAway={ask.putAway} />
            ) : null}

            <JarShelf />
            <OwedRow />

            <TodayList
              rows={
                work === null
                  ? view.rows
                  : view.rows.filter((r) => !work.hidden.has(r.id))
              }
              work={
                work?.costs
                  ? {
                      ...work.costs,
                      onOpen: () => {
                        requestWorkDiary();
                        onOpenDiary?.();
                      },
                    }
                  : null
              }
              waiting={view.queue.length}
              spentLabel={view.spentLabel}
              onOpenInbox={() => router.push('/inbox')}
              onOpenSpend={openSpend}
              onConfirm={(id) =>
                void run(() => actions.setStatus(id, 'kept'))
              }
              onDelete={(id) => {
                const name =
                  snap.cycleSpends.find((s) => s.id === id)?.merchant ??
                  '';

                void run(() =>
                  actions.setStatus(id, 'deleted'),
                ).then((saved) => {
                  if (saved) {
                    offerUndo(
                      t('undo.deleted', { name }),
                      t('undo.action'),
                      () => void run(() => actions.undo(id)),
                    );
                  }
                });
              }}
            />
          </Animated.View>
        </Animated.ScrollView>
      </PullDetector>

      <PullToAdd
        pull={pulling.pull}
        leave={leave}
        heading={t('quick.ticket', {
          no: String(snap.cycleSpends.length + 1).padStart(3, '0'),
        })}
        pullLabel={t('today.pull.add')}
        releaseLabel={t('today.pull.release')}
      />
    </View>
  );
}
