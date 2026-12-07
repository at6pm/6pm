import { useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import Animated, { type AnimatedRef } from 'react-native-reanimated';

import { readSpendsBetween, useStoreQuery } from '../../data/diary-queries';
import { useMoney, useMoneyActions } from '../../data/money-provider';
import type { MoneyStore } from '../../data/money-store';
import { useI18n } from '../../i18n/i18n';
import { useMoneyFormat } from '../../money/use-money-format';
import { useDesignInsets } from '../../ui/layout/design-insets';
import { useTheme } from '../../ui/theme/theme';
import { useOfferUndo } from '../../ui/undo/undo-host';
import { useRunAction } from '../companion/use-run-action';
import { useHomePageScroll } from '../home/home-scroll';
import { useHomePageShown } from '../home/home-page';
import { SpendRow } from '../today/spend-row';
import { useSpendLabels } from '../today/use-spend-rows';
import { toRowViews } from '../today/today-view';
import { AskEntry } from './ask-entry';
import { useOpenAsk } from '../duo/spread-pane';

type Filter = 'all' | 'in' | 'out';

function normalize(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase()
    .replace(/đ/g, 'd')
    .trim();
}

export function DiaryPage({ scrollRef }: {
  readonly scrollRef: AnimatedRef<Animated.ScrollView>;
}) {
  const router = useRouter();
  const { palette } = useTheme();
  const { t, language } = useI18n();
  const { top, bottom } = useDesignInsets();
  const money = useMoneyFormat();
  const snap = useMoney();
  const actions = useMoneyActions();
  const run = useRunAction();
  const offerUndo = useOfferUndo();
  const labels = useSpendLabels();
  const onScroll = useHomePageScroll('diary');
  const shown = useHomePageShown();
  const openAsk = useOpenAsk();

  const tr = (vi: string, en: string) =>
    language === 'vi' ? vi : en;

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [limit, setLimit] = useState(60);

  const read = useCallback(
    (store: MoneyStore) =>
      readSpendsBetween(store, '1900-01-01', snap.today),
    [snap.today],
  );

  const data = useStoreQuery(read);
  const query = normalize(search);
  const numericQuery = query.replace(/[.,\s]/g, '');

  const categoryNames = useMemo(
    () => new Map(snap.categories.map(c => [c.id, c.name])),
    [snap.categories],
  );

  const allRows = useMemo(
    () => [...(data ?? [])]
      .filter(s =>
        s.status === 'kept' ||
        s.status === 'caught' ||
        s.status === 'pending' ||
        s.status === 'skipped')
      .sort((a, b) =>
        b.day.localeCompare(a.day) ||
        b.at.localeCompare(a.at)),
    [data],
  );

  const rows = allRows
    .filter(s =>
      filter === 'all' ||
      (filter === 'in'
        ? s.direction === 'in'
        : s.direction !== 'in'))
    .filter(s => {
      if (!query) return true;

      const content = normalize([
        s.merchant,
        s.note,
        categoryNames.get(s.categoryId),
        money.full(s.amount),
      ].filter(Boolean).join(' '));

      return content.includes(query) ||
        (/^\d+$/.test(numericQuery) &&
          money.full(s.amount)
            .replace(/[^\d]/g, '')
            .includes(numericQuery));
    });

  const visible = rows.slice(0, limit);
  const days = [...new Set(visible.map(s => s.day))];

  const totals = new Map<string, { income: number; expense: number }>();

  for (const s of allRows) {
    if (s.status !== 'kept') continue;

    const total = totals.get(s.day) ?? {
      income: 0,
      expense: 0,
    };

    if (s.direction === 'in') {
      total.income += s.amount;
    } else {
      total.expense += s.amount;
    }

    totals.set(s.day, total);
  }

  const open = (id: string) => {
    router.push(`/spend/${id}`);
  };

  const confirm = (id: string) => {
    void run(() => actions.setStatus(id, 'kept'));
  };

  const remove = (id: string) => {
    const name = allRows.find(s => s.id === id)?.merchant ?? '';

    void run(() => actions.setStatus(id, 'deleted'))
      .then(saved => {
        if (!saved) return;

        offerUndo(
          t('undo.deleted', { name }),
          t('undo.action'),
          () => void run(() => actions.undo(id)),
        );
      });
  };

  return (
    <Animated.ScrollView
      ref={scrollRef}
      onScroll={onScroll}
      scrollEventThrottle={16}
      scrollsToTop={shown}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      contentInsetAdjustmentBehavior="never"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{
        paddingTop: top(64),
        paddingHorizontal: 16,
        paddingBottom: bottom(124),
        gap: 16,
      }}
    >
      <Text style={{
        fontSize: 32,
        fontWeight: '700',
        color: palette.ink,
      }}>
        {tr('Nhật ký', 'Diary')}
      </Text>

      <View style={{
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: palette.cell,
        borderRadius: 18,
        paddingHorizontal: 14,
        minHeight: 48,
        gap: 8,
      }}>
        <Text style={{
          fontSize: 23,
          color: palette.inkSoft,
        }}>
          ⌕
        </Text>

        <TextInput
          value={search}
          onChangeText={value => {
            setSearch(value);
            setLimit(60);
          }}
          placeholder={tr(
            'Tìm giao dịch...',
            'Search transactions...',
          )}
          placeholderTextColor={palette.inkSoft}
          autoCorrect={false}
          returnKeyType="search"
          style={{
            flex: 1,
            minHeight: 48,
            color: palette.ink,
            fontSize: 16,
          }}
        />

        {search.length > 0 ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={tr('Xóa tìm kiếm', 'Clear search')}
            hitSlop={10}
            onPress={() => {
              setSearch('');
              setLimit(60);
            }}
          >
            <Text style={{
              color: palette.inkSoft,
              fontSize: 22,
            }}>
              ×
            </Text>
          </Pressable>
        ) : null}
      </View>

      <View style={{
        flexDirection: 'row',
        gap: 4,
        padding: 4,
        borderRadius: 18,
        backgroundColor: palette.cell,
      }}>
        {(['all', 'in', 'out'] as const).map((item, i) => (
          <Pressable
            key={item}
            accessibilityRole="button"
            accessibilityState={{ selected: filter === item }}
            onPress={() => {
              setFilter(item);
              setLimit(60);
            }}
            style={{
              flex: 1,
              padding: 11,
              borderRadius: 14,
              alignItems: 'center',
              backgroundColor: filter === item
                ? palette.btnBg
                : 'transparent',
            }}
          >
            <Text style={{
              color: filter === item
                ? palette.btnFg
                : palette.inkSoft,
              fontWeight: filter === item ? '700' : '500',
            }}>
              {[
                tr('Tất cả', 'All'),
                tr('Khoản thu', 'Income'),
                tr('Khoản chi', 'Expenses'),
              ][i]}
            </Text>
          </Pressable>
        ))}
      </View>

      {data != null ? (
        <Text style={{
          fontSize: 12,
          color: palette.inkSoft,
          paddingHorizontal: 4,
        }}>
          {rows.length} {tr('giao dịch', 'transactions')}
        </Text>
      ) : null}

      {days.map(day => {
        const dayRows = visible.filter(s => s.day === day);
        const views = toRowViews(dayRows, snap.categories, labels);
        const total = totals.get(day) ?? {
          income: 0,
          expense: 0,
        };

        const dateLabel = new Intl.DateTimeFormat(
          language === 'vi' ? 'vi-VN' : 'en-GB',
          {
            weekday: 'long',
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
          },
        ).format(new Date(`${day}T12:00:00`));

        return (
          <View key={day} style={{ gap: 8 }}>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push({
                pathname: '/day',
                params: { day },
              })}
              style={{
                gap: 6,
                paddingHorizontal: 4,
              }}
            >
              <View style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
              }}>
                <Text style={{
                  flex: 1,
                  color: palette.ink,
                  fontWeight: '700',
                  fontSize: 15,
                }}>
                  {day === snap.today
                    ? tr('Hôm nay', 'Today')
                    : dateLabel}
                </Text>

                <Text style={{
                  color: palette.inkSoft,
                  fontSize: 12,
                }}>
                  {tr('Xem ngày', 'View day')} ›
                </Text>
              </View>

              <View style={{
                flexDirection: 'row',
                flexWrap: 'wrap',
                gap: 12,
              }}>
                <Text style={{
                  color: palette.dark ? '#70d9a3' : '#269c68',
                  fontSize: 12,
                  fontWeight: '600',
                }}>
                  {tr('Thu', 'In')} +{money.full(total.income)}
                </Text>

                <Text style={{
                  color: palette.dark ? '#ff8585' : '#d74747',
                  fontSize: 12,
                  fontWeight: '600',
                }}>
                  {tr('Chi', 'Out')} −{money.full(total.expense)}
                </Text>
              </View>
            </Pressable>

            <View style={{
              backgroundColor: palette.cell,
              borderRadius: 20,
              overflow: 'hidden',
            }}>
              {views.map(row => (
                <SpendRow
                  key={row.id}
                  row={row}
                  confirmLabel={t('today.row.confirm')}
                  deleteLabel={t('today.row.delete')}
                  editLabel={t('details.edit')}
                  photoLabel={t('photo.kept')}
                  onConfirm={confirm}
                  onDelete={remove}
                  onOpen={open}
                />
              ))}
            </View>
          </View>
        );
      })}

      {rows.length === 0 ? (
        <View style={{
          backgroundColor: palette.cell,
          borderRadius: 20,
          padding: 28,
          alignItems: 'center',
          gap: 10,
        }}>
          <Text style={{
            fontSize: 32,
            color: palette.inkSoft,
          }}>
            {search ? '⌕' : '≡'}
          </Text>
          <Text style={{
            color: palette.inkSoft,
            textAlign: 'center',
          }}>
            {data == null
              ? tr('Đang tải...', 'Loading...')
              : search
                ? tr(
                    'Không tìm thấy giao dịch',
                    'No matching transactions',
                  )
                : tr(
                    'Chưa có giao dịch',
                    'No transactions yet',
                  )}
          </Text>
        </View>
      ) : null}

      {rows.length > limit ? (
        <Pressable
          onPress={() => setLimit(v => v + 60)}
          style={{
            padding: 16,
            alignItems: 'center',
            borderRadius: 18,
            backgroundColor: palette.cell,
          }}
        >
          <Text style={{
            color: palette.ink,
            fontWeight: '600',
          }}>
            {tr('Xem thêm', 'Show more')}
          </Text>
        </Pressable>
      ) : null}

      <AskEntry onAsk={openAsk} />
    </Animated.ScrollView>
  );
}
