
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useRef, useState } from 'react';

import {
  DEFAULT_CLOSE_AT,
  leadIncome,
  type Payday,
} from '@6pm/domain';

import { useMoneyStore } from '../../data/money-provider';
import { importedSpentBetween } from '../../data/import-actions';
import { completeOnboarding } from '../../data/onboarding';
import { useI18n } from '../../i18n/i18n';
import { useHomeCurrency } from '../../money/use-money-format';
import { haptics } from '../../ui/haptics';
import { useClock } from '../../ui/theme/clock';

import { billName } from './bill-copy';
import {
  billTotal,
  chosenBills,
  dealDeck,
  NO_BILL_ANSWERS,
  type BillAnswers,
} from './bill-deck';
import { DECK_START, type DeckNav } from './bill-deck-view';
import { firstDayOfIncomes } from './first-day-incomes';

import {
  lastsTo,
  moneyPages,
  planOfAnswers,
  toggleWay,
  type LastFor,
  type MoneyWay,
  type MoneyWaysAnswers,
  type PayEvery,
} from './money-ways';

import {
  firstDay,
  startingIncome,
  startingPay,
} from './onboarding-maths';

import { STEP_COUNT } from './onboarding-palette';

/**
 * SpendMate onboarding.
 *
 * 0 - Welcome
 * 1 - Income
 * 2 - Fixed bills
 * 3 - Theme
 * 4 - Companion
 */

const START = { payday: 25 } as const;
const LEAVE_MS = 650;

export const WELCOME_STEP = 0;
export const MONEY_IN_STEP = 1;
export const BILLS_STEP = 2;
export const LOOK_STEP = 3;
export const COMPANION_STEP = 4;

export const LAST_STEP = STEP_COUNT - 1;
export const SHOWN_STEPS = STEP_COUNT;
export const CATCH_STEP = LAST_STEP;

export function shownIndex(step: number): number {
  return Math.max(0, Math.min(LAST_STEP, step));
}

/** Onboarding answers, navigation and initial money setup. */
export function useOnboarding(startStep = WELCOME_STEP) {
  const router = useRouter();
  const store = useMoneyStore();
  const i18n = useI18n();
  const { today } = useClock();
  const currency = useHomeCurrency();

  const [step, setStep] = useState(() =>
    Math.max(WELCOME_STEP, Math.min(LAST_STEP, startStep)),
  );

  const [direction, setDirection] = useState<1 | -1>(1);

  // Income setup.
  const [income, setIncome] = useState<number>(() =>
    startingIncome(currency),
  );

  const [wheelGuide, setWheelGuide] = useState(true);

  const [payday, setPaydayState] = useState<Payday>({
    kind: 'sameDay',
    day: START.payday,
  });

  const [ways, setWays] = useState<readonly MoneyWay[]>([]);

  const [payAmount, setPayAmount] = useState<number>(() =>
    startingPay(currency),
  );

  const [every, setEvery] = useState<PayEvery>('weekly');

  const [weekday, setWeekday] =
    useState<MoneyWaysAnswers['weekday']>(4);

  const [fortnightAfter, setFortnightAfter] = useState(false);

  const [twiceDays, setTwiceDays] =
    useState<MoneyWaysAnswers['twiceDays']>([15, 'last']);

  const [lastFor, setLastFor] = useState<LastFor>({
    kind: 'monthEnd',
  });

  const [moneyPage, setMoneyPage] = useState(0);

  // Preserve the original fixed-bill deck.
  const [answers, setAnswers] =
    useState<BillAnswers>(NO_BILL_ANSWERS);

  const [nav, setNav] = useState<DeckNav>(DECK_START);

  // Imported spending is used when joining an existing pay cycle.
  const [spentSincePayday, setSpentSincePayday] =
    useState<number | null>(null);

  const [leaving, setLeaving] = useState(false);

  const busy = useRef(false);

  /**
   * Reset monetary answers if the home currency changes.
   */
  const [countedIn, setCountedIn] = useState(currency.code);

  if (countedIn !== currency.code) {
    setCountedIn(currency.code);
    setIncome(startingIncome(currency));
    setPayAmount(startingPay(currency));
    setAnswers(NO_BILL_ANSWERS);
    setNav(DECK_START);
    setSpentSincePayday(null);
  }

  // Fixed bills.
  const deck = dealDeck(answers);
  const bills = chosenBills(deck, answers);
  const billSum = billTotal(bills);

  // Original income answers and follow-up pages.
  const reach: MoneyWaysAnswers = {
    ways,
    income,
    payday,
    payAmount,
    every,
    weekday,
    fortnightAfter,
    twiceDays,
    lastFor,
  };

  const pages = moneyPages(reach);

  const page =
    pages[Math.min(moneyPage, pages.length - 1)] ?? 'ways';

  const made = planOfAnswers(reach, today);

  const incomes = made.incomes?.incomes ?? null;
  const lastUntil = made.incomes?.lastUntil ?? null;

  const monthIncome = made.income;
  const planPayday = made.payday;

  const landed =
    incomes !== null && leadIncome(incomes) === null;

  /**
   * Savings are optional in SpendMate.
   * No automatic savings deduction during onboarding.
   */
  const futureYou = 0;

  // Preserve the original daily-budget calculations.
  const firstOfIncomes =
    incomes === null
      ? null
      : firstDayOfIncomes(
          {
            incomes,
            anchor: planPayday,
            lastUntil,
            bills,
            futureYou,
          },
          today,
          currency,
        );

  const first =
    firstOfIncomes ??
    firstDay(
      {
        income,
        payday,
        bills: billSum,
        futureYou,
        spentSincePayday,
        futureYouAtPayday: false,
      },
      today,
      currency,
    );

  const dailyHint = firstDay(
    {
      income,
      payday,
      bills: 0,
      futureYou: 0,
    },
    today,
    currency,
  ).line;

  // Preserve imported spending when joining an existing pay cycle.
  const joinedSince = first.joined ? first.since : null;

  useFocusEffect(
    useCallback(() => {
      if (joinedSince === null) return;

      let active = true;

      void importedSpentBetween(store, joinedSince, today)
        .then((spent) => {
          if (active && spent > 0) {
            setSpentSincePayday(spent);
          }
        })
        .catch(() => undefined);

      return () => {
        active = false;
      };
    }, [joinedSince, store, today]),
  );

  /**
   * Save the initial plan and open Home.
   *
   * DEFAULT_CLOSE_AT is retained for compatibility with the
   * existing data model until automatic daily rollover is
   * implemented separately.
   */
  const finish = async () => {
    if (busy.current) return;

    busy.current = true;
    setLeaving(true);
    haptics.tap();

    const shown = new Promise<void>((resolve) => {
      setTimeout(resolve, LEAVE_MS);
    });

    try {
      await completeOnboarding(
        store,
        {
          income: monthIncome,
          payday: planPayday,

          // Savings are configured later in Settings.
          futureYou: 0,

          bills: bills.map((b) => ({
            name: billName(i18n, b.card, b.option),
            icon: b.icon,
            hue: b.hue,
            amount: b.amount,
            dueDay: b.dueDay,
            kind: b.kind,

            ...(b.monthsLeft === undefined
              ? {}
              : { monthsLeft: b.monthsLeft }),
          })),

          // Payment methods are optional.
          wallets: [],

          // Keep the existing data schema compatible.
          closeAt: DEFAULT_CLOSE_AT,

          spentSincePayday: first.joined
            ? spentSincePayday
            : null,

          futureYouAtPayday: false,

          // Preserve all income sources and their schedules.
          ...(made.incomes === null
            ? {}
            : { incomes: made.incomes }),
        },
        {
          today,
          language: i18n.language,
        },
      );
    } catch {
      busy.current = false;
      setLeaving(false);
      return;
    }

    await shown;

    router.replace('/');
  };

  /**
   * Preserve the original sideways income-page transitions.
   */
  const turn = (toward: 1 | -1, apply: () => void) => {
    if (toward === direction || step !== MONEY_IN_STEP) {
      setDirection(toward);
      apply();
      return;
    }

    setDirection(toward);
    requestAnimationFrame(apply);
  };

  /**
   * Move between the five main onboarding steps.
   */
  const go = (target: number) => {
    if (busy.current) return;

    if (target > LAST_STEP) {
      void finish();
      return;
    }

    const nextStep = Math.max(WELCOME_STEP, target);

    haptics.tap();

    turn(nextStep >= step ? 1 : -1, () => {
      if (
        step === MONEY_IN_STEP &&
        nextStep !== MONEY_IN_STEP
      ) {
        setWheelGuide(false);
      }

      // Returning to income shows its last follow-up page.
      if (nextStep === MONEY_IN_STEP) {
        setMoneyPage(
          nextStep < step ? pages.length - 1 : 0,
        );
      }

      // Returning to bills does not replay the previous fling.
      if (nextStep === BILLS_STEP) {
        setNav((n) => ({
          ...n,
          from: null,
        }));
      }

      setStep(nextStep);
    });
  };

  /**
   * Advance through income follow-ups before moving to bills.
   */
  const next = () => {
    if (busy.current) return;

    if (step === MONEY_IN_STEP) {
      if (page === 'ways' && ways.length === 0) {
        return;
      }

      const at = pages.indexOf(page);

      if (at < pages.length - 1) {
        haptics.tap();

        turn(1, () => {
          setMoneyPage(at + 1);
        });

        return;
      }
    }

    go(step + 1);
  };

  /**
   * Go back through income follow-ups before the previous step.
   */
  const back = () => {
    if (busy.current) return;

    const at = pages.indexOf(page);

    if (step === MONEY_IN_STEP && at > 0) {
      haptics.tap();

      turn(-1, () => {
        setMoneyPage(at - 1);
      });

      return;
    }

    go(step - 1);
  };

  return {
    // Navigation.
    step,
    direction,
    leaving,
    go,
    next,
    back,
    skip: () => go(step + 1),
    finish: () => void finish(),

    // Income.
    reach,
    page,
    moneyPage: pages.indexOf(page),
    monthIncome,
    planPayday,
    firstOfIncomes,

    lastsTo: lastsTo(
      lastFor,
      today,
      planPayday,
      incomes ?? [],
    ),

    toggleWay: (way: MoneyWay) => {
      setWays((w) => toggleWay(w, way));
    },

    setPayAmount,
    setEvery,
    setWeekday,
    setFortnightAfter,
    setTwiceDays,
    setLastFor,

    currency,
    today,
    income,
    payday,
    wheelGuide,
    landed,

    setIncome,
    setPayday: setPaydayState,
    endWheelGuide: () => setWheelGuide(false),

    // Fixed bills.
    answers,
    nav,
    deck,
    bills,
    billSum,
    setAnswers,

    billGo: (index: number, dir: 1 | -1) => {
      haptics.tap();

      setNav((n) => ({
        index,
        from: n.index,
        direction: dir,
        moves: n.moves + 1,
      }));
    },

    // Existing budget calculations.
    futureYou,
    first,
    dailyHint,
    setSpentSincePayday,
  };
}

export type Onboarding = ReturnType<typeof useOnboarding>;
