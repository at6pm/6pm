
import {
  currencyOf,
  FUTURE_YOU_POT_ID,
  futureYouIn,
  joinedCycle,
  leadIncome,
  nextPay,
  occasionsOf,
  moneyInAsk,
  monthlyIncomeOf,
  newYearJarOf,
  nextNewYearWindow,
  owedByPerson,
  paydayPreview,
  planReminders,
  receiptBankOf,
  type CloseNews,
  type LocalDate,
  type LunarTradition,
  type PaydayPreview,
  type PlannedNotification,
  type QuietWayInput,
  type WaitingMoney,
} from '@6pm/domain';

import type { CatchSeen } from '../../data/first-catch';
import { periodOf, waitingOf, type MoneySnapshot } from '../../data/money-store';
import type {
  NotificationMemory,
  NotificationSettings,
} from '../../data/notification-settings';
import { openOwedOf, owedLineOf } from '../../data/owed-actions';
import { joinedAnswersOf, planCurrencyCode } from '../../data/plan-settings';

const WATCHED_WAYS = ['alert', 'applePay'] as const;

/** Money in that still needs classification. */
export function waitingMoneyOf(
  snapshot: MoneySnapshot,
  tradition: LunarTradition | null,
): WaitingMoney[] {
  const { plan } = snapshot;
  if (plan === null) return [];

  const owed = openOwedOf(snapshot).map(owedLineOf);
  const jar = newYearJarOf(snapshot.pots);
  const window =
    tradition === null
      ? null
      : nextNewYearWindow(snapshot.today, tradition);

  return waitingOf(snapshot)
    .filter((s) => s.direction === 'in')
    .map((s): WaitingMoney => {
      const ask = moneyInAsk(
        {
          day: s.day,
          amount: s.amount,
          merchant: s.merchant,
          note: s.note,
          memo: s.memo,
          hint: s.moneyIn === 'refund' ? 'refund' : null,
        },
        {
          income: monthlyIncomeOf(plan),
          incomes: plan.incomes,
          anchor: plan.payday,
          cycle: snapshot.cycle,
          spends: [],
          owed,
          season: {
            window,
            jar:
              jar === null
                ? null
                : {
                    id: jar.id,
                    goal: jar.goal,
                    held: snapshot.potSaved[jar.id] ?? 0,
                  },
          },
        },
      );

      if (ask?.kind === 'pay' || ask?.kind === 'bonus') {
        return { kind: ask.kind, name: null };
      }

      if (ask?.kind === 'payback') {
        return {
          kind: 'payback',
          name: ask.name ?? null,
        };
      }

      return { kind: 'other', name: null };
    });
}

/** Capture channels that have gone quiet. */
export function quietWaysOf(input: {
  readonly catches: readonly CatchSeen[];
  readonly lastAlert: {
    readonly day: LocalDate;
    readonly bank: string | null;
  } | null;
  readonly ways: {
    readonly alert: boolean;
    readonly applePay: boolean;
  };
  readonly memory: NotificationMemory;
}): QuietWayInput[] {
  const out: QuietWayInput[] = [];

  for (const way of WATCHED_WAYS) {
    if (!input.ways[way]) continue;

    const own = input.catches.filter(
      (c) => c.source === way,
    );

    const latest = own.reduce<CatchSeen | null>(
      (a, c) => (a === null || c.at > a.at ? c : a),
      null,
    );

    if (latest === null) continue;

    let last = latest.day;

    if (
      way === 'alert' &&
      input.lastAlert &&
      input.lastAlert.day > last
    ) {
      last = input.lastAlert.day;
    }

    out.push({
      way,
      lastCatch: last,
      bank:
        way === 'alert'
          ? (input.lastAlert?.bank ??
            receiptBankOf(latest.detail))
          : null,
      told: input.memory.quietTold[way] ?? null,
    });
  }

  return out;
}

/** Payday notification and budget preview. */
export function paydayNoticeOf(
  snapshot: MoneySnapshot,
): {
  readonly on: LocalDate;
  readonly preview: PaydayPreview;
} | null {
  const { plan } = snapshot;

  if (plan === null) return null;

  if (plan.incomes !== undefined) {
    const lead = leadIncome(plan.incomes);

    if (lead === null) return null;

    if (lead.rhythm.kind !== 'monthly') {
      const joined = joinedCycle(
        snapshot.cycle,
        joinedAnswersOf(plan),
      );

      const pay = nextPay({
        today: snapshot.today,
        anchor: plan.payday,
        incomes: plan.incomes,
        bills: snapshot.bills,
        jars:
          futureYouIn(plan.futureYou, joined) +
          occasionsOf(
            snapshot.pots,
            snapshot.setAsideThisCycle,
          ),
        currency: currencyOf(planCurrencyCode(plan)),
        waitingFor: periodOf(snapshot)?.due ?? null,
      });

      return pay === null
        ? null
        : {
            on: pay.on,
            preview: {
              jars: pay.jars,
              daily: pay.daily,
              until: pay.until,
            },
          };
    }
  }

  if (plan.payday.kind === 'varies') return null;

  return {
    on: snapshot.cycle.payday,
    preview: paydayPreview({
      payday: snapshot.cycle.payday,
      rule: plan.payday,
      income: plan.income,
      futureYou: plan.futureYou,
      bills: snapshot.bills,
      pots: snapshot.pots,
      saved: snapshot.potSaved,
      currency: currencyOf(planCurrencyCode(plan)),
    }),
  };
}

export function paydayOf(
  snapshot: MoneySnapshot,
): PaydayPreview | null {
  return paydayNoticeOf(snapshot)?.preview ?? null;
}

const YEAR_CARD = true;

/**
 * SpendMate does not require a daily close.
 *
 * Preserve payday, capture health and personal reminders.
 * Legacy close reminders are always disabled.
 */
export function plannedNotifications(input: {
  readonly now: Date;
  readonly snapshot: MoneySnapshot;
  readonly settings: NotificationSettings;
  readonly readyShown: ReadonlySet<string>;
  readonly tradition: LunarTradition | null;
  readonly quietWays: readonly QuietWayInput[];
}): PlannedNotification[] {
  const { snapshot, tradition } = input;

  const seasonJar = newYearJarOf(snapshot.pots);

  const news: CloseNews = {
    jars: snapshot.pots.filter(
      (p) => p.id !== FUTURE_YOU_POT_ID,
    ),
    saved: snapshot.potSaved,
    readyShown: input.readyShown,
    tradition,
    seasonJarId: seasonJar?.id ?? null,
    waiting: waitingMoneyOf(snapshot, tradition),
    yearCard: YEAR_CARD,
  };

  const people = owedByPerson(
    openOwedOf(snapshot).map(owedLineOf),
  );

  const keyOf = new Map(
    people.flatMap((p) =>
      p.lines.map((l) => [l.id, p] as const),
    ),
  );

  const owed = openOwedOf(snapshot).map((row) => {
    const person = keyOf.get(row.id);

    return {
      key: person?.key ?? `line:${row.id}`,
      name: person?.name ?? row.name,
      amount: row.amount,
      remindAt: row.remindAt,
    };
  });

  return planReminders({
    now: input.now,
    on: {
      ...input.settings.on,
      close: false,
    },
    closeAt: null,
    closedDays: new Set(
      snapshot.closedDays.map((d) => d.day),
    ),
    news,
    payday: paydayNoticeOf(snapshot)?.on ?? null,
    owed,
    quietWays: input.quietWays,
  }).filter((notice) => notice.kind !== 'close');
}

/** Capture reminder memory after rebuilding notifications. */
export function memoryAfter(
  memory: NotificationMemory,
  planned: readonly PlannedNotification[],
  now: Date,
): NotificationMemory {
  const quietTold: Record<string, string> = {};

  for (const [way, at] of Object.entries(
    memory.quietTold,
  )) {
    if (new Date(at).getTime() <= now.getTime()) {
      quietTold[way] = at;
    }
  }

  for (const notice of planned) {
    if (notice.kind === 'capture') {
      quietTold[notice.way] = notice.at.toISOString();
    }
  }

  return { quietTold };
}
