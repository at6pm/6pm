
import { addDays, hourOf, localDateOf, parts, type LocalDate } from './local-date';

/** 'HH:MM' on the phone's clock. */
export type ClockTime = string;

/** Retained for compatibility with existing plans. */
export const DEFAULT_CLOSE_AT: ClockTime = '18:00';

/** SpendMate starts a new money day at local midnight. */
export const LATE_CLOSE_CUTOFF_HOUR = 0;

/** Legacy close-time options retained for compatibility. */
export const CLOSE_TIME_OPTIONS: readonly ClockTime[] = Array.from(
  { length: 36 },
  (_, i) => {
    const minutes = 15 * 60 + i * 15;
    return clockOf(minutes / 60);
  },
);

export function hoursOf(time: ClockTime): number {
  const [h, m] = time.split(':').map(Number);

  if (
    h === undefined ||
    m === undefined ||
    Number.isNaN(h) ||
    Number.isNaN(m)
  ) {
    throw new RangeError(`Not a clock time: ${time}`);
  }

  return h + m / 60;
}

/** Decimal hour to HH:MM. */
export function clockOf(hour: number): ClockTime {
  const h = Math.floor(hour);
  const m = Math.floor((hour - h) * 60 + 1e-6);

  return `${String(h % 24).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/** Legacy close states retained for existing screens. */
export type CloseMoment =
  | 'before'
  | 'due'
  | 'open'
  | 'late'
  | 'closed';

export function closeMoment(
  hour: number,
  closeAt: ClockTime,
  closed: boolean,
): CloseMoment {
  if (closed) return 'closed';

  const due = hoursOf(closeAt);

  if (hour < due) return 'before';
  if (hour < due + 1) return 'due';
  if (hour < Math.max(due + 2, 20.5)) return 'open';

  return 'late';
}

/**
 * File transactions under their local calendar day.
 * There is no previous-day grace period after midnight.
 */
export function filingDay(
  today: LocalDate,
  hour: number,
): LocalDate {
  return hour < LATE_CLOSE_CUTOFF_HOUR
    ? addDays(today, -1)
    : today;
}

/**
 * The money day follows the phone's local calendar.
 * A new day begins at 00:00.
 */
export function moneyDayOf(instant: Date): LocalDate {
  return localDateOf(instant);
}

/**
 * The money clock follows the local clock.
 * 01:30 is 1.5, not 25.5.
 */
export function moneyHourOf(instant: Date): number {
  return hourOf(instant);
}

/**
 * Legacy reminder scheduling retained until
 * manual close reminders are removed separately.
 */
export const CLOSE_REMINDER_DAYS = 14;

export interface CloseReminderSlot {
  readonly day: LocalDate;
  readonly at: Date;
}

export function closeRemindersAhead(
  now: Date,
  closeAt: ClockTime,
  closedDays: ReadonlySet<LocalDate>,
  days: number = CLOSE_REMINDER_DAYS,
): CloseReminderSlot[] {
  const hours = hoursOf(closeAt);
  const hour = Math.floor(hours);
  const minute = Math.round((hours - hour) * 60);
  const today = moneyDayOf(now);

  const slots: CloseReminderSlot[] = [];

  for (let i = 0; i < days; i += 1) {
    const day = addDays(today, i);

    if (closedDays.has(day)) continue;

    const { year, month, day: date } = parts(day);

    const at = new Date(
      year,
      month - 1,
      date,
      hour,
      minute,
    );

    if (at.getTime() > now.getTime()) {
      slots.push({ day, at });
    }
  }

  return slots;
}
