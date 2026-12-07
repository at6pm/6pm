import { ReportDonut } from './report-donut';
import { useI18n } from '../../i18n/i18n';
import { useCallback, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { readSpendsBetween, useStoreQuery } from '../../data/diary-queries';
import { useMoney } from '../../data/money-provider';
import type { MoneyStore } from '../../data/money-store';
import { useMoneyFormat } from '../../money/use-money-format';
import { useTheme } from '../../ui/theme/theme';

type Period = 'week' | 'month' | 'year';

const GREEN = '#269c68';
const RED = '#dc6464';
const COLORS = ['#5398d6', '#df9861', '#64aa85', '#a68ad3', '#d77999', '#b4a254'];

function key(d: Date) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-');
}

function range(today: string, period: Period, offset: number) {
  const d = new Date(today + 'T12:00:00');
  let from: Date;
  let to: Date;

  if (period === 'week') {
    from = new Date(d);
    from.setDate(d.getDate() - (d.getDay() + 6) % 7 + offset * 7);
    to = new Date(from);
    to.setDate(from.getDate() + 6);
  } else if (period === 'month') {
    from = new Date(d.getFullYear(), d.getMonth() + offset, 1);
    to = new Date(d.getFullYear(), d.getMonth() + offset + 1, 0);
  } else {
    from = new Date(d.getFullYear() + offset, 0, 1);
    to = new Date(d.getFullYear() + offset, 11, 31);
  }
  return { from: key(from), to: key(to) };
}

export function SpendingReport() {
  const { palette } = useTheme();
  const { language } = useI18n();
  const tr = (vi: string, en: string) => language === 'vi' ? vi : en;
  const snap = useMoney();
  const money = useMoneyFormat();
  const [period, setPeriod] = useState<Period>('month');
  const [offset, setOffset] = useState(0);

  const current = range(snap.today, period, offset);
  const previous = range(snap.today, period, offset - 1);

  const read = useCallback(async (store: MoneyStore) => {
    const [now, before] = await Promise.all([
      readSpendsBetween(store, current.from, current.to),
      readSpendsBetween(store, previous.from, previous.to),
    ]);
    return {
      now: now.filter(s => s.status === 'kept'),
      before: before.filter(s => s.status === 'kept'),
    };
  }, [current.from, current.to, previous.from, previous.to]);

  const data = useStoreQuery(read);
  const rows = data?.now ?? [];
  const income = rows.filter(s => s.direction === 'in')
    .reduce((sum, s) => sum + s.amount, 0);
  const expense = rows.filter(s => s.direction !== 'in')
    .reduce((sum, s) => sum + s.amount, 0);
  const oldExpense = (data?.before ?? [])
    .filter(s => s.direction !== 'in')
    .reduce((sum, s) => sum + s.amount, 0);

  const oldIncome = (data?.before ?? [])
    .filter(s => s.direction === 'in')
    .reduce((sum, s) => sum + s.amount, 0);

  const change = (amount: number, before: number) => {
    if (before <= 0) return tr('Chưa có dữ liệu kỳ trước', 'No previous data');
    const percent = Math.round((amount - before) / before * 100);
    return `${percent > 0 ? '+' : ''}${percent}% ${tr('so với kỳ trước', 'vs previous period')}`;
  };

  const grouped = new Map<string, number>();
  for (const row of rows) {
    if (row.direction === 'in') continue;
    const id = row.categoryId ?? '';
    grouped.set(id, (grouped.get(id) ?? 0) + row.amount);
  }
  const categories = [...grouped.entries()].sort((a, b) => b[1] - a[1]);
  const card = { backgroundColor: palette.cell, borderRadius: 20, padding: 16 };

  return (
    <View style={{ gap: 12 }}>
      <Text style={{ color: palette.ink, fontSize: 32, fontWeight: '700' }}>
        {tr('Báo cáo', 'Reports')}
      </Text>

      <View style={{ flexDirection: 'row', gap: 4, padding: 4,
        backgroundColor: palette.cell, borderRadius: 18 }}>
        {(['week', 'month', 'year'] as const).map((item, i) => (
          <Pressable key={item}
            onPress={() => { setPeriod(item); setOffset(0); }}
            style={{ flex: 1, padding: 12, borderRadius: 14,
              backgroundColor: period === item ? palette.glass : 'transparent',
              alignItems: 'center' }}>
            <Text style={{ color: palette.ink,
              fontWeight: period === item ? '700' : '400' }}>
              {[tr('Tuần', 'Week'), tr('Tháng', 'Month'), tr('Năm', 'Year')][i]}
            </Text>
          </Pressable>
        ))}
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center',
        justifyContent: 'space-between', paddingHorizontal: 8 }}>
        <Pressable hitSlop={12} onPress={() => setOffset(v => v - 1)}>
          <Text style={{ color: palette.ink, fontSize: 28 }}>‹</Text>
        </Pressable>
        <Pressable onPress={() => setOffset(0)}>
          <Text style={{ color: palette.ink, fontWeight: '600' }}>
            {current.from.split('-').reverse().join('/')} – {current.to.split('-').reverse().join('/')}
          </Text>
        </Pressable>
        <Pressable hitSlop={12} onPress={() => setOffset(v => Math.min(0, v + 1))}>
          <Text style={{ color: palette.ink, fontSize: 28, opacity: offset === 0 ? 0.3 : 1 }}>›</Text>
        </Pressable>
      </View>

      <View style={{ flexDirection: 'row', gap: 10 }}>
        {[
          [tr('Tổng thu', 'Income'), income, GREEN, oldIncome],
          [tr('Tổng chi', 'Expenses'), expense, RED, oldExpense],
        ].map(([label, amount, color, before]) => (
          <View key={String(label)} style={{ ...card, flex: 1, gap: 8 }}>
            <Text style={{ color: palette.inkSoft }}>{label}</Text>
            <Text numberOfLines={1} adjustsFontSizeToFit
              style={{ color: String(color), fontSize: 23, fontWeight: '700' }}>
              {money.full(Number(amount))}
            </Text>
            <Text style={{ color: palette.inkSoft, fontSize: 11 }}>
              {change(Number(amount), Number(before))}
            </Text>
          </View>
        ))}
      </View>

      <View style={{ ...card, gap: 8 }}>
        <Text style={{ color: palette.inkSoft }}>{tr('Thu trừ chi', 'Income minus expenses')}</Text>
        <Text style={{ fontSize: 28, fontWeight: '700',
          color: income >= expense ? GREEN : RED }}>
          {money.full(income - expense)}
        </Text>
        <Text style={{ color: palette.inkSoft }}>
          {income > 0
            ? tr('Tỷ lệ tiết kiệm: ', 'Savings rate: ') + Math.round((income - expense) / income * 100) + '%'
            : tr('Chưa có khoản thu trong kỳ', 'No income this period')}
        </Text>

      </View>

      <View style={{ ...card, gap: 16 }}>
        <Text style={{ color: palette.ink, fontSize: 19, fontWeight: '700' }}>
          {tr('Chi tiêu theo danh mục', 'Expenses by category')}
        </Text>

        {expense > 0 ? (
          <ReportDonut
            total={expense}
            label={tr('Tổng chi', 'Expenses')}
            formatted={money.short(expense)}
            slices={categories.map(([, amount], i) => ({
              amount,
              color: COLORS[i % COLORS.length]!,
            }))}
          />
        ) : (
          <Text style={{
            color: palette.inkSoft,
            textAlign: 'center',
            padding: 20,
          }}>
            {data === undefined
              ? tr('Đang tải...', 'Loading...')
              : tr('Chưa có khoản chi', 'No expenses')}
          </Text>
        )}

        {categories.map(([id, amount], i) => (
          <View key={id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <View style={{ width: 12, height: 12, borderRadius: 6,
              backgroundColor: COLORS[i % COLORS.length] }} />
            <View style={{ flex: 1 }}>
              <Text style={{ color: palette.ink }}>
                {snap.categories.find(c => c.id === id)?.name ?? tr('Khác', 'Other')}
              </Text>
              <Text style={{ color: palette.inkSoft, fontSize: 12 }}>
                {expense ? Math.round(amount / expense * 100) : 0}%
              </Text>
            </View>
            <Text style={{ color: palette.ink, fontWeight: '600' }}>
              {money.full(amount)}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}
