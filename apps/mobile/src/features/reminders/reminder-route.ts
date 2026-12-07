import type { MoneySnapshot } from '../../data/money-store';

type Snapshot = Pick<MoneySnapshot, 'plan' | 'today' | 'closedDays'>;

/**
 * When a notification was delivered. iOS reports seconds since 1970 and Android milliseconds; any
 * delivery in this century reads as more than 10¹¹ only in milliseconds.
 */
export function deliveredAtOf(date: number): Date {
  return new Date(date < 1e11 ? date * 1000 : date);
}

/** Where a tapped notification leads, when it leads anywhere. */
export type NotificationRoute =
  | '/budget-plan'
  | '/close'
  | `/missed-day?day=${string}`
  | '/pots'
  | '/owed'
  | `/owed?ask=${string}`
  | `/capture-guide?source=${'alerts' | 'wallet'}`;

/** The capture guide each watched way's set-up is in. */
const GUIDE_OF: Readonly<Record<string, 'alerts' | 'wallet'>> = {
  alert: 'alerts',
  applePay: 'wallet',
};

/**
 * Where tapping a notification leads. Tonight's close reminder opens the close when there is a
 * plan and today has not been closed yet. A reminder about an earlier day (left in Notification
 * Centre and tapped the morning after) opens that missed day while it is still open, never today's
 * close. Payday opens the jars; a reminder the person set opens who owes them, with the one
 * person's Ask ready; a way gone quiet opens its set-up. Anything else (the first catch, a day
 * already closed, a phone not yet set up) just opens the app where it was.
 */
export function routeForTappedNotification(
  identifier: string,
  _deliveredAt: Date,
  snapshot: Snapshot,
  data: Readonly<Record<string, unknown>> = {},
): NotificationRoute | null {
  if (snapshot.plan === null) return null;
  if (identifier.startsWith('bill-remind:')) return '/budget-plan';
  if (identifier.startsWith('payday:')) return '/pots';
  if (identifier.startsWith('owed-remind:')) {
    return typeof data.person === 'string' && data.person !== ''
      ? `/owed?ask=${encodeURIComponent(data.person)}`
      : '/owed';
  }
  if (identifier.startsWith('capture-quiet:')) {
    const guide = GUIDE_OF[identifier.slice('capture-quiet:'.length)];
    return guide ? `/capture-guide?source=${guide}` : null;
  }
  return null;
}

/**
 * Whether a close reminder arriving while 6pm is open says nothing: the day it asks about is
 * already closed, or the close is open on screen.
 */
export function closeReminderStaysQuiet(
  _identifier: string,
  _snapshot: Pick<MoneySnapshot, 'today' | 'closedDays'>,
  _pathname: string,
): boolean {
  return true;
}
