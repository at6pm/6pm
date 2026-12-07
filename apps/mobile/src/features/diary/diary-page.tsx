import { useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  type AnimatedRef,
} from 'react-native-reanimated';
import { localeOf } from '@6pm/i18n';
import { body } from '../../ui/type/fonts';
import { Symbol } from '../../ui/icons/symbol';
import { haptics } from '../../ui/haptics';
import { useHeaderMeasure, type HeaderShape } from '../home/header-measure';
import { useHomeScroll } from '../home/home-scroll';

import { readSpendsBetween, useStoreQuery } from '../../data/diary-queries';
import { useMoney, useMoneyActions } from '../../data/money-provider';
import { waitingOf, type MoneyStore } from '../../data/money-store';
import { workOf } from '../../data/work-money';
import { WorkFilter, WorkDiary } from '../work/work-diary';
import { useWorkDiaryRequest } from '../work/work-diary-request';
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
import { OwedRow } from '../owed/owed-row';

type Filter = 'all' | 'in' | 'out';

const FILTERS = ['all', 'in', 'out'] as const;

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


  const waiting = waitingOf(snap).length;
  const workEnabled = workOf(snap) !== null;
  const [work, setWork] = useState(false);
  const workRequest = useWorkDiaryRequest();
  const showWork = workEnabled && work;

  useEffect(() => {
    if (workEnabled && workRequest > 0) setWork(true);
  }, [workEnabled, workRequest]);

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [limit, setLimit] = useState(60);
  const measure = useHeaderMeasure('diary', HEADER);
  const { pageY } = useHomeScroll();
  const y = pageY[2];
  const selected = useSharedValue(0);
  const [segmentWidth, setSegmentWidth] = useState(0);

  useEffect(() => {
    selected.set(withTiming(FILTERS.indexOf(filter), MOTION));
  }, [filter, selected]);

  const titleMotion = useAnimatedStyle(() => ({
    opacity: Math.max(0, Math.min(1, 1 - y.value / 70)),
    transform: [{
      translateY: Math.min(Math.max(0, y.value), 80) * 0.3,
    }],
  }));

  const segmentMotion = useAnimatedStyle(() => ({
    transform: [{
      translateX: selected.value * segmentWidth,
    }],
  }));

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
    <View style={{ flex: 1 }}>
      <View pointerEvents="none" style={{
        height: Math.max(0, top(62)),
        backgroundColor: palette.st[0],
      }} />
    <Animated.ScrollView
      ref={scrollRef}
      stickyHeaderIndices={showWork ? [] : [2]}
      onScroll={onScroll}
      scrollEventThrottle={16}
      scrollsToTop={shown}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      contentInsetAdjustmentBehavior="never"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{
        paddingTop: 6,
        paddingHorizontal: 16,
        paddingBottom: bottom(124),
        gap: 16,
      }}
    >
      <Animated.View
        onLayout={measure.layout('block')}
        style={titleMotion}
      >
        <Text
          accessibilityRole="header"
          onLayout={measure.layout('title')}
          onTextLayout={measure.lines('title')}
          style={{ ...body(32, 700), color: palette.ink }}
        >
          {t('tabs.diary')}
        </Text>
      </Animated.View>

      <View style={{ gap: 10 }}>
        <OwedRow />

        <Pressable
          accessibilityRole="button"
          onPress={() => {
            haptics.tap();
            router.push('/inbox');
          }}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
            minHeight: 64,
            padding: 14,
            borderRadius: 20,
            backgroundColor: palette.cell,
          }}
        >
          <View style={{
            width: 38,
            height: 38,
            borderRadius: 12,
            backgroundColor: waiting > 0
              ? palette.accent
              : palette.chipBg,
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <Symbol
              name="inbox"
              size={22}
              color={waiting > 0
                ? palette.accentFg
                : palette.ink}
            />
          </View>

          <View style={{ flex: 1, gap: 3 }}>
            <Text style={{
              ...body(16, 650),
              color: palette.ink,
            }}>
              {waiting > 0
                ? t('today.inbox.waiting', { count: waiting })
                : t('inbox.title')}
            </Text>
            <Text style={{
              ...body(13),
              color: palette.inkSoft,
            }}>
              {waiting > 0
                ? t('today.inbox.sub')
                : t('inbox.empty.title')}
            </Text>
          </View>

          <Symbol
            name="chevron_right"
            size={22}
            color={palette.inkSoft}
          />
        </Pressable>

        {workEnabled ? (
          <WorkFilter work={showWork} onChange={setWork} />
        ) : null}
      </View>

      {showWork ? <View /> : (
      <View style={{
        gap: 10,
        backgroundColor: palette.sheetSolid,
        borderRadius: 20,
        paddingVertical: 8,
      }}>

      <View style={{
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: palette.cell,
        borderRadius: 18,
        paddingHorizontal: 14,
        minHeight: 48,
        gap: 8,
      }}>
        <Symbol
          name="search"
          size={23}
          color={palette.inkSoft}
        />

        <TextInput
          value={search}
          onChangeText={value => {
            setSearch(value);
            setLimit(60);
          }}
          placeholder={t('diary.list.search')}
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
            accessibilityLabel={t('diary.list.clear')}
            hitSlop={10}
            onPress={() => {
              setSearch('');
              setLimit(60);
            }}
          >
            <Symbol
              name="close"
              size={22}
              color={palette.inkSoft}
            />
          </Pressable>
        ) : null}
      </View>

      <View
        onLayout={e => setSegmentWidth(
          Math.max(0, (e.nativeEvent.layout.width - 8) / 3)
        )}
        style={{
          flexDirection: 'row',
          padding: 4,
          borderRadius: 18,
          backgroundColor: palette.cell,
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
            backgroundColor: palette.btnBg,
          }, segmentMotion]}
        />
        {FILTERS.map((item, i) => (
          <Pressable
            key={item}
            accessibilityRole="button"
            accessibilityState={{ selected: filter === item }}
            onPress={() => {
              if (filter !== item) haptics.tap();
              setFilter(item);
              setLimit(60);
            }}
            style={{
              flex: 1,
              padding: 11,
              borderRadius: 14,
              alignItems: 'center',
              backgroundColor: 'transparent',
            }}
          >
            <Text style={{
              color: filter === item
                ? palette.btnFg
                : palette.inkSoft,
              ...body(14, filter === item ? 700 : 500),
            }}>
              {[
                t('diary.list.all'),
                t('diary.list.income'),
                t('diary.list.expense'),
              ][i]}
            </Text>
          </Pressable>
        ))}
      </View>

      </View>
      )}

      {showWork ? <WorkDiary /> : (
      <Animated.View
        key={filter}
        entering={FadeIn.duration(220).reduceMotion(ReduceMotion.System)}
        style={{ gap: 16 }}
      >
      {data != null ? (
        <Text style={{
          ...body(12),
          color: palette.inkSoft,
          paddingHorizontal: 4,
        }}>
          {t('diary.list.count', { count: rows.length })}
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
          localeOf(language),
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
                  ...body(15, 700),
                }}>
                  {day === snap.today
                    ? t('diary.list.today')
                    : dateLabel}
                </Text>

                <Text style={{
                  color: palette.inkSoft,
                  ...body(12),
                }}>
                  {t('diary.list.viewDay')} ›
                </Text>
              </View>

              <View style={{
                flexDirection: 'row',
                flexWrap: 'wrap',
                gap: 12,
              }}>
                <Text style={{
                  color: palette.dark ? '#70d9a3' : '#269c68',
                  ...body(12, 600),
                }}>
                  {t('diary.list.in')} +{money.full(total.income)}
                </Text>

                <Text style={{
                  color: palette.dark ? '#ff8585' : '#d74747',
                  ...body(12, 600),
                }}>
                  {t('diary.list.out')} −{money.full(total.expense)}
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
              ? t('diary.list.loading')
              : search
                ? t('diary.list.noMatch')
                : t('diary.list.empty')}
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
            {t('diary.list.more')}
          </Text>
        </Pressable>
      ) : null}

      </Animated.View>
      )}
    </Animated.ScrollView>
    </View>
  );
}
