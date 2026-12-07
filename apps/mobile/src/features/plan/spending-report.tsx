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
        Báo cáo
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
              {['Tuần', 'Tháng', 'Năm'][i]}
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
        {[['Tổng thu', income, GREEN], ['Tổng chi', expense, RED]].map(([label, amount, color]) => (
          <View key={String(label)} style={{ ...card, flex: 1, gap: 8 }}>
            <Text style={{ color: palette.inkSoft }}>{label}</Text>
            <Text numberOfLines={1} adjustsFontSizeToFit
              style={{ color: String(color), fontSize: 23, fontWeight: '700' }}>
              {money.full(Number(amount))}
            </Text>
          </View>
        ))}
      </View>

      <View style={{ ...card, gap: 8 }}>
        <Text style={{ color: palette.inkSoft }}>Thu trừ chi</Text>
        <Text style={{ fontSize: 28, fontWeight: '700',
          color: income >= expense ? GREEN : RED }}>
          {money.full(income - expense)}
        </Text>
        <Text style={{ color: palette.inkSoft }}>
          {income > 0
            ? 'Tỷ lệ thu còn lại: ' + Math.round((income - expense) / income * 100) + '%'
            : 'Chưa có khoản thu trong kỳ'}
        </Text>
        <Text style={{ color: palette.inkSoft }}>
          {oldExpense > 0
            ? 'Chi tiêu so với kỳ trước: ' + Math.round((expense - oldExpense) / oldExpense * 100) + '%'
            : 'Chưa có dữ liệu chi kỳ trước'}
        </Text>
      </View>

      <View style={{ ...card, gap: 16 }}>
        <Text style={{ color: palette.ink, fontSize: 19, fontWeight: '700' }}>
          Chi tiêu theo danh mục
        </Text>

        {expense > 0 ? (
          <View style={{ height: 16, borderRadius: 8,
            overflow: 'hidden', flexDirection: 'row' }}>
            {categories.map(([id, amount], i) => (
              <View key={id} style={{ flex: amount,
                backgroundColor: COLORS[i % COLORS.length] }} />
            ))}
          </View>
        ) : (
          <Text style={{ color: palette.inkSoft, textAlign: 'center', padding: 20 }}>
            Chưa có khoản chi
          </Text>
        )}

        {categories.map(([id, amount], i) => (
          <View key={id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <View style={{ width: 12, height: 12, borderRadius: 6,
              backgroundColor: COLORS[i % COLORS.length] }} />
            <View style={{ flex: 1 }}>
              <Text style={{ color: palette.ink }}>
                {snap.categories.find(c => c.id === id)?.name ?? 'Khác'}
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
