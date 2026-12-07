
import { createContext, use, useEffect, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';

import { hourOf, localDateOf, type LocalDate } from '@6pm/domain';

export interface Clock {
  readonly now: Date;

  /** The current calendar day in the phone's local time zone. */
  readonly today: LocalDate;

  /** Noon on the current day, for printing its weekday and date. */
  readonly dayDate: Date;

  /** Decimal hour used by the dynamic sky and Companion. */
  readonly hour: number;

  /** Retained for compatibility with existing screens. */
  readonly closeHour: number;
}

function read(now: Date): Clock {
  const today = localDateOf(now);
  const hour = hourOf(now);

  return {
    now,
    today,
    dayDate: new Date(`${today}T12:00:00`),
    hour,
    closeHour: hour,
  };
}

const ClockContext = createContext<Clock>(read(new Date()));

/**
 * Developer builds can pin the clock for previews and testing.
 * Null follows the real time.
 */
let pinned: Date | null = null;

const pinListeners = new Set<() => void>();

export function pinClock(at: Date | null): void {
  pinned = at;

  for (const listener of pinListeners) {
    listener();
  }
}

/** Current time, including a pinned developer clock. */
export function clockNow(): Date {
  return pinned ?? new Date();
}

/** Returns the pinned time, or null when following real time. */
export function pinnedClock(): Date | null {
  return pinned;
}

/**
 * SpendMate follows the phone's local calendar.
 *
 * A new day starts automatically at 00:00.
 * The clock refreshes every minute and when the app returns
 * to the foreground.
 */
export function ClockProvider({
  children,
}: {
  readonly children: ReactNode;
}) {
  const [clock, setClock] = useState(() => read(clockNow()));

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;

    const tick = () => {
      const now = clockNow();

      setClock(read(now));

      if (AppState.currentState !== 'active') return;

      timer = setTimeout(
        tick,
        60_000 -
          (now.getSeconds() * 1000 + now.getMilliseconds()) +
          50,
      );
    };

    tick();

    const subscription = AppState.addEventListener(
      'change',
      (state) => {
        clearTimeout(timer);
        if (state === 'active') tick();
      },
    );

    const onPin = () => {
      clearTimeout(timer);
      tick();
    };

    pinListeners.add(onPin);

    return () => {
      clearTimeout(timer);
      subscription.remove();
      pinListeners.delete(onPin);
    };
  }, []);

  return (
    <ClockContext value={clock}>
      {children}
    </ClockContext>
  );
}

export function useClock(): Clock {
  return use(ClockContext);
}
