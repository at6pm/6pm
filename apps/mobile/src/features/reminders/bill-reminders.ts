import { addDays, billCountsIn, billDueIn } from '@6pm/domain';

import type { MoneySnapshot } from '../../data/money-store';
import type { NotificationSettings } from '../../data/notification-settings';
import type { NotificationRequest } from './notification-schedule';

const WORDS: Readonly<Record<string, readonly [string, string]>> = {
  vi: ['đến hạn ngày mai', 'đến hạn hôm nay'],
  en: ['is due tomorrow', 'is due today'],
  'zh-Hans': ['明天到期', '今天到期'],
  ja: ['は明日が支払期限です', 'は今日が支払期限です'],
  ko: ['내일 납부 예정', '오늘 납부 예정'],
  th: ['ครบกำหนดพรุ่งนี้', 'ครบกำหนดวันนี้'],
  id: ['jatuh tempo besok', 'jatuh tempo hari ini'],
  es: ['vence mañana', 'vence hoy'],
  fr: ['arrive à échéance demain', 'arrive à échéance aujourd’hui'],
  de: ['ist morgen fällig', 'ist heute fällig'],
};

export function billReminderRequests(input: {
  readonly now: Date;
  readonly snapshot: MoneySnapshot;
  readonly settings: NotificationSettings;
  readonly language: string;
  readonly formatAmount: (amount: number) => string;
}): NotificationRequest[] {
  const { now, snapshot, settings } = input;
  if (!settings.on.reminders || snapshot.plan === null) return [];

  const words = WORDS[input.language] ?? WORDS.en!;
  const { cycle } = snapshot;
  const requests: NotificationRequest[] = [];

  for (const bill of snapshot.bills) {
    if (bill.archivedAt != null) continue;
    if (bill.paidCycle === cycle.start) continue;
    if (!billCountsIn(bill, cycle)) continue;
    if (bill.amount <= 0) continue;

    const due = billDueIn(cycle, bill.dueDay);

    for (const offset of [-1, 0] as const) {
      const day = addDays(due, offset);
      const at = new Date(`${day}T09:00:00`);

      if (at.getTime() <= now.getTime()) continue;

      const label = offset === -1 ? words[0] : words[1];
      const amount = settings.amounts
        ? ` · ${input.formatAmount(bill.amount)}`
        : '';

      requests.push({
        id: `bill-remind:${bill.id}:${day}`,
        kind: 'reminders',
        at,
        body: `${bill.name} ${label}${amount}`,
        data: { billId: bill.id },
      });
    }
  }

  return requests.sort(
    (a, b) => a.at.getTime() - b.at.getTime(),
  );
}
