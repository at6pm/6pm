
import { describe, expect, it } from 'vitest';

import {
  CLOSE_REMINDER_DAYS,
  CLOSE_TIME_OPTIONS,
  LATE_CLOSE_CUTOFF_HOUR,
  clockOf,
  closeMoment,
  closeRemindersAhead,
  filingDay,
  moneyDayOf,
  moneyHourOf,
} from './close-time';

describe('closeMoment', () => {
  it('preserves legacy evening close states', () => {
    expect(closeMoment(17.5, '18:00', false)).toBe('before');
    expect(closeMoment(18.12, '18:00', false)).toBe('due');
    expect(closeMoment(19.5, '18:00', false)).toBe('open');
    expect(closeMoment(20.4, '18:00', false)).toBe('open');
    expect(closeMoment(21.5, '18:00', false)).toBe('late');
    expect(closeMoment(21.5, '18:00', true)).toBe('closed');
  });

  it('is late no earlier than two hours after a later close', () => {
    expect(closeMoment(22.9, '21:00', false)).toBe('open');
    expect(closeMoment(23, '21:00', false)).toBe('late');
  });
});

describe('clock helpers', () => {
  it('formats decimal hours correctly', () => {
    expect(clockOf(18.12)).toBe('18:07');
    expect(clockOf(21.5)).toBe('21:30');
    expect(clockOf(0)).toBe('00:00');
    expect(clockOf(1.5)).toBe('01:30');
  });

  it('preserves legacy close-time options', () => {
    expect(CLOSE_TIME_OPTIONS[0]).toBe('15:00');
    expect(CLOSE_TIME_OPTIONS.at(-1)).toBe('23:45');
    expect(CLOSE_TIME_OPTIONS).toHaveLength(36);
  });

  it('uses midnight as the day boundary', () => {
    expect(LATE_CLOSE_CUTOFF_HOUR).toBe(0);
  });

  it('files transactions under their calendar day', () => {
    expect(filingDay('2026-10-10', 0)).toBe('2026-10-10');
    expect(filingDay('2026-10-10', 0.67)).toBe('2026-10-10');
    expect(filingDay('2026-10-10', 9)).toBe('2026-10-10');
    expect(filingDay('2026-10-10', 23.99)).toBe('2026-10-10');
  });
});

describe('the SpendMate money day', () => {
  it('starts a new day at local midnight', () => {
    expect(
      moneyDayOf(new Date(2026, 9, 11, 23, 59, 59)),
    ).toBe('2026-10-11');

    expect(
      moneyDayOf(new Date(2026, 9, 12, 0, 0, 0)),
    ).toBe('2026-10-12');

    expect(
      moneyDayOf(new Date(2026, 9, 12, 0, 30)),
    ).toBe('2026-10-12');

    expect(
      moneyDayOf(new Date(2026, 9, 12, 3, 59)),
    ).toBe('2026-10-12');

    expect(
      moneyDayOf(new Date(2026, 9, 12, 4, 0)),
    ).toBe('2026-10-12');
  });

  it('rolls forward across a month boundary', () => {
    expect(
      moneyDayOf(new Date(2026, 9, 31, 23, 59)),
    ).toBe('2026-10-31');

    expect(
      moneyDayOf(new Date(2026, 10, 1, 0, 0)),
    ).toBe('2026-11-01');

    expect(
      moneyDayOf(new Date(2026, 10, 1, 1, 0)),
    ).toBe('2026-11-01');
  });

  it('rolls forward across a year boundary', () => {
    expect(
      moneyDayOf(new Date(2026, 11, 31, 23, 59)),
    ).toBe('2026-12-31');

    expect(
      moneyDayOf(new Date(2027, 0, 1, 0, 0)),
    ).toBe('2027-01-01');

    expect(
      moneyDayOf(new Date(2027, 0, 1, 2, 0)),
    ).toBe('2027-01-01');
  });

  it('handles leap-year dates', () => {
    expect(
      moneyDayOf(new Date(2028, 1, 29, 0, 0)),
    ).toBe('2028-02-29');

    expect(
      moneyDayOf(new Date(2028, 2, 1, 0, 0)),
    ).toBe('2028-03-01');
  });

  it('uses the local clock without extending past midnight', () => {
    expect(
      moneyHourOf(new Date(2026, 9, 12, 0, 0)),
    ).toBe(0);

    expect(
      moneyHourOf(new Date(2026, 9, 12, 0, 30)),
    ).toBe(0.5);

    expect(
      moneyHourOf(new Date(2026, 9, 12, 1, 30)),
    ).toBe(1.5);

    expect(
      moneyHourOf(new Date(2026, 9, 12, 4, 0)),
    ).toBe(4);

    expect(
      moneyHourOf(new Date(2026, 9, 12, 18, 30)),
    ).toBe(18.5);
  });

  it('does not carry the previous evening into a new day', () => {
    expect(
      closeMoment(
        moneyHourOf(new Date(2026, 9, 12, 1, 0)),
        '18:00',
        false,
      ),
    ).toBe('before');
  });
});

describe('legacy closeRemindersAhead', () => {
  const none = new Set<string>();

  it('schedules today and the following days', () => {
    const slots = closeRemindersAhead(
      new Date(2026, 9, 15, 9, 0),
      '18:30',
      none,
    );

    expect(slots).toHaveLength(CLOSE_REMINDER_DAYS);

    expect(slots[0]).toEqual({
      day: '2026-10-15',
      at: new Date(2026, 9, 15, 18, 30),
    });

    expect(slots[13]).toEqual({
      day: '2026-10-28',
      at: new Date(2026, 9, 28, 18, 30),
    });
  });

  it('leaves out days already closed', () => {
    const slots = closeRemindersAhead(
      new Date(2026, 9, 15, 9, 0),
      '18:00',
      new Set(['2026-10-15', '2026-10-17']),
    );

    expect(
      slots.map((s) => s.day).slice(0, 3),
    ).toEqual([
      '2026-10-16',
      '2026-10-18',
      '2026-10-19',
    ]);
  });

  it('starts tomorrow after the scheduled time', () => {
    const slots = closeRemindersAhead(
      new Date(2026, 9, 15, 18, 0),
      '18:00',
      none,
    );

    expect(slots[0]?.day).toBe('2026-10-16');

    expect(slots).toHaveLength(
      CLOSE_REMINDER_DAYS - 1,
    );
  });

  it('starts with the current calendar day after midnight', () => {
    const slots = closeRemindersAhead(
      new Date(2026, 9, 16, 1, 0),
      '18:00',
      none,
    );

    expect(slots[0]).toEqual({
      day: '2026-10-16',
      at: new Date(2026, 9, 16, 18, 0),
    });

    expect(slots).toHaveLength(CLOSE_REMINDER_DAYS);
  });

  it('crosses a month end', () => {
    const slots = closeRemindersAhead(
      new Date(2026, 9, 31, 9, 0),
      '23:45',
      none,
      2,
    );

    expect(slots).toEqual([
      {
        day: '2026-10-31',
        at: new Date(2026, 9, 31, 23, 45),
      },
      {
        day: '2026-11-01',
        at: new Date(2026, 10, 1, 23, 45),
      },
    ]);
  });
});
