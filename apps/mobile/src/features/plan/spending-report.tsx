import { ReportDonut } from './report-donut';
import { useI18n } from '../../i18n/i18n';
import {
  useCallback, useEffect, useState,
  type ReactNode,
} from 'react';
import Animated, {
  Easing,
  FadeIn,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useHeaderMeasure, type HeaderShape } from '../home/header-measure';
import { useHomeScroll } from '../home/home-scroll';
import { Pressable, Text, View } from 'react-native';
import { readSpendsBetween, useStoreQuery } from '../../data/diary-queries';
import { useMoney } from '../../data/money-provider';
import type { MoneyStore } from '../../data/money-store';
import { useMoneyFormat } from '../../money/use-money-format';
import { body } from '../../ui/type/fonts';
import { Symbol } from '../../ui/icons/symbol';
import { useTheme } from '../../ui/theme/theme';

type Period = 'week' | 'month' | 'year';

const PERIODS = ['week', 'month', 'year'] as const;

const HEADER: HeaderShape = {
  parents: { title: 'block' },
  texts: ['title'],
  title: 'title',
  padRight: 0,
};

const MOTION = {
  duration: 280,
  easing: Easing.out(Easing.cubic),
  reduceMotion: ReduceMotion.System,
} as const;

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

export function SpendingReport({
  renderSections,
}: {
  readonly renderSections?: (sections: ReactNode[]) => ReactNode;
}) {
  const { palette } = useTheme();
  const { t, language } = useI18n();
  const snap = useMoney();
  const money = useMoneyFormat();
  const [period, setPeriod] = useState<Period>('month');
  const [offset, setOffset] = useState(0);
  const measure = useHeaderMeasure('plan', HEADER);
  const { pageY } = useHomeScroll();
  const y = pageY[1];
  const selected = useSharedValue(1);
  const [segmentWidth, setSegmentWidth] = useState(0);

  useEffect(() => {
    selected.set(withTiming(PERIODS.indexOf(period), MOTION));
  }, [period, selected]);

  const titleMotion = useAnimatedStyle(() => ({
    opacity: Math.max(0, 1 - y.value / 70),
    transform: [{
      translateY: Math.min(Math.max(0, y.value), 80) * 0.3,
    }],
  }));

  const segmentMotion = useAnimatedStyle(() => ({
    transform: [{
      translateX: selected.value * segmentWidth,
    }],
  }));

  const current = range(snap.today, period, offset);
  const previous = range(snap.today, period, offset - 1);

  const queryKey = `${current.from}:${current.to}:${previous.from}:${previous.to}`;

  const read = useCallback(async (store: MoneyStore) => {
    const [now, before] = await Promise.all([
      readSpendsBetween(store, current.from, current.to),
      readSpendsBetween(store, previous.from, previous.to),
    ]);
    return {
      queryKey,
      now: now.filter(s => s.status === 'kept'),
      before: before.filter(s => s.status === 'kept'),
    };
  }, [current.from, current.to, previous.from, previous.to, queryKey]);

  const result = useStoreQuery(read);
  const data = result?.queryKey === queryKey ? result : null;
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
    if (before <= 0) return t('report.noPrevious');
    const percent = Math.round((amount - before) / before * 100);
    return `${percent > 0 ? '+' : ''}${percent}% ${t('report.comparison')}`;
  };

  const dateLabel = (day: string) =>
    new Intl.DateTimeFormat(language, {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(new Date(day + 'T12:00:00'));

  const grouped = new Map<string, number>();
  for (const row of rows) {
    if (row.direction === 'in') continue;
    const id = row.categoryId ?? '';
    grouped.set(id, (grouped.get(id) ?? 0) + row.amount);
  }
  const categories = [...grouped.entries()].sort((a, b) => b[1] - a[1]);
  const card = { backgroundColor: palette.cell, borderRadius: 20, padding: 16 };

  const sections = [
      <Animated.View key="title"
        onLayout={measure.layout('block')}
        style={titleMotion}
      >
        <Text
          accessibilityRole="header"
          onLayout={measure.layout('title')}
          onTextLayout={measure.lines('title')}
          style={{ color: palette.ink, ...body(32, 700) }}
        >
          {t('report.title')}
        </Text>
      </Animated.View>,

      <View key="controls" style={{
        gap: 12,
        backgroundColor: palette.sheetSolid,
        borderRadius: 20,
        paddingVertical: 8,
      }}>
      <View
        onLayout={e => setSegmentWidth(
          Math.max(0, (e.nativeEvent.layout.width - 8) / 3)
        )}
        style={{
          flexDirection: 'row',
          padding: 4,
          backgroundColor: palette.cell,
          borderRadius: 18,
        }}
      >
        <Animated.View
          pointerEvents="none"
          style={[{
            position: 'absolute',
            left: 4,
            top: 4,
            bottom: 4,
            width: segmentWidth,
            borderRadius: 14,
            backgroundColor: palette.glass,
          }, segmentMotion]}
        />
        {PERIODS.map((item, i) => (
          <Pressable key={item}
            accessibilityRole="button"
            accessibilityState={{ selected: period === item }}
            onPress={() => { setPeriod(item); setOffset(0); }}
            style={{ flex: 1, padding: 12, borderRadius: 14,
              backgroundColor: 'transparent',
              alignItems: 'center' }}>
            <Text style={{ color: palette.ink,
              ...body(14, period === item ? 700 : 400) }}>
              {[t('report.week'), t('report.month'), t('report.year')][i]}
            </Text>
          </Pressable>
        ))}
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center',
        justifyContent: 'space-between', paddingHorizontal: 8 }}>
        <Pressable hitSlop={12} onPress={() => setOffset(v => v - 1)}>
          <Symbol name="chevron_right" size={26}
            color={palette.ink}
            style={{ transform: [{ rotate: '180deg' }] }} />
        </Pressable>
        <Pressable onPress={() => setOffset(0)}>
          <Text style={{ color: palette.ink, ...body(14, 600) }}>
            {dateLabel(current.from)} – {dateLabel(current.to)}
          </Text>
        </Pressable>
        <Pressable hitSlop={12} disabled={offset === 0} onPress={() => setOffset(v => Math.min(0, v + 1))}>
          <View style={{ opacity: offset === 0 ? 0.3 : 1 }}>
            <Symbol name="chevron_right" size={26} color={palette.ink} />
          </View>
        </Pressable>
      </View>

      </View>,

      <Animated.View
        key={queryKey}
        entering={FadeIn.duration(220).reduceMotion(ReduceMotion.System)}
        style={{ gap: 12 }}
      >
      <View style={{ flexDirection: 'row', gap: 10 }}>
        {[
          [t('report.income'), income, GREEN, oldIncome],
          [t('report.expense'), expense, RED, oldExpense],
        ].map(([label, amount, color, before]) => (
          <View key={String(label)} style={{ ...card, flex: 1, gap: 8 }}>
            <Text style={{ color: palette.inkSoft }}>{label}</Text>
            <Text numberOfLines={1} adjustsFontSizeToFit
              style={{ color: String(color), ...body(23, 700) }}>
              {data === null ? '—' : money.full(Number(amount))}
            </Text>
            <Text style={{ color: palette.inkSoft, fontSize: 11 }}>
              {data === null ? t('report.loading') : change(Number(amount), Number(before))}
            </Text>
          </View>
        ))}
      </View>

      <View style={{ ...card, gap: 8 }}>
        <Text style={{ color: palette.inkSoft }}>{t('report.net')}</Text>
        <Text style={{ ...body(28, 700),
          color: income >= expense ? GREEN : RED }}>
          {data === null ? '—' : money.full(income - expense)}
        </Text>
        <Text style={{ color: palette.inkSoft }}>
          {data === null ? t('report.loading') : income > 0
            ? t('report.savings') + Math.round((income - expense) / income * 100) + '%'
            : t('report.noIncome')}
        </Text>

      </View>

      <View style={{ ...card, gap: 16 }}>
        <Text style={{ color: palette.ink, ...body(19, 700) }}>
          {t('report.categories')}
        </Text>

        {expense > 0 ? (
          <ReportDonut
            total={expense}
            label={t('report.expense')}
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
            {data === null
              ? t('report.loading')
              : t('report.noExpenses')}
          </Text>
        )}

        {categories.map(([id, amount], i) => (
          <View key={id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <View style={{ width: 12, height: 12, borderRadius: 6,
              backgroundColor: COLORS[i % COLORS.length] }} />
            <View style={{ flex: 1 }}>
              <Text style={{ color: palette.ink }}>
                {snap.categories.find(c => c.id === id)?.name ?? t('report.other')}
              </Text>
              <Text style={{ color: palette.inkSoft, fontSize: 12 }}>
                {expense ? Math.round(amount / expense * 100) : 0}%
              </Text>
            </View>
            <Text style={{ color: palette.ink, ...body(14, 600) }}>
              {money.full(amount)}
            </Text>
          </View>
        ))}
      </View>
      </Animated.View>,
  ];

  return renderSections
    ? <>{renderSections(sections)}</>
    : <View style={{ gap: 12 }}>{sections}</View>;
}
