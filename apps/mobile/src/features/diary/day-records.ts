import {
  sumCounted,
  sumDayPart,
  type CategoryRow,
  type LocalDate,
  type SpendRow,
  type Vnd,
} from '@6pm/domain';

import { toRowViews, type Labels } from '../today/today-view';
import type { SpendRowView } from '../today/spend-row';
import { countedSpendOf } from './jar-lines';

/** A payment voided by a later bank message. */
export interface VoidedRecord {
  readonly spend: SpendRow;
  readonly why: 'failed' | 'reversal';
}

/** Records stored for a calendar day. */
export interface DayRecordsData {
  readonly spends: readonly SpendRow[];
  readonly givenBack: Readonly<Record<string, LocalDate>>;
  readonly voided: readonly VoidedRecord[];
  /** Legacy close information, retained for compatibility. */
  readonly closed: boolean;
}

export interface DayRecords {
  readonly records: readonly SpendRow[];
  readonly kept: readonly SpendRow[];
  readonly voided: readonly VoidedRecord[];
  readonly total: Vnd;
  readonly brought: boolean;
}

/**
 * SpendMate displays records independently of daily closing.
 * Imported-only history retains its original calculation.
 */
export function dayRecordsOf(
  data: DayRecordsData,
  notDaily: ReadonlySet<string>,
): DayRecords {
  const kept = data.spends.filter(
    (s) => s.status === 'kept',
  );

  const brought =
    !data.closed &&
    kept.length > 0 &&
    kept.every((s) => s.source === 'import');

  const counted = kept.map(countedSpendOf);

  return {
    records: data.spends,
    kept,
    voided: data.voided,
    total: brought
      ? sumCounted(counted, notDaily)
      : sumDayPart(counted, notDaily),
    brought,
  };
}

/** Additional labels for transaction history. */
export interface DayRowWords {
  readonly back: (day: LocalDate) => string;
  readonly voided: (why: VoidedRecord['why']) => string;
}

/**
 * Display all stored transactions, including pending records,
 * refunds and payments voided by the bank.
 */
export function dayRowViews(
  day: DayRecords,
  givenBack: Readonly<Record<string, LocalDate>>,
  categories: readonly CategoryRow[],
  labels: Labels,
  words: DayRowWords,
): {
  readonly rows: readonly SpendRowView[];
  readonly voided: readonly SpendRowView[];
} {
  const rows = toRowViews(
    day.records,
    categories,
    labels,
  ).map((row) => {
    const back = givenBack[row.id];

    return back
      ? { ...row, tag: words.back(back) }
      : row;
  });

  const voided = toRowViews(
    day.voided.map((v) => v.spend),
    categories,
    labels,
  ).map((row, i) => ({
    ...row,
    reviewable: false,
    skipped: true,
    first: rows.length === 0 && i === 0,
    tag: words.voided(
      day.voided[i]?.why ?? 'failed',
    ),
  }));

  return { rows, voided };
}
