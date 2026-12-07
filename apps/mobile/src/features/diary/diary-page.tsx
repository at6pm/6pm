import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Image, Pressable, Text, TextInput, View } from 'react-native';
import Animated, { type AnimatedRef } from 'react-native-reanimated';

import { readSpendsBetween, useStoreQuery } from '../../data/diary-queries';
import { useMoney } from '../../data/money-provider';
import type { MoneyStore } from '../../data/money-store';
import { photoUri } from '../../data/device-photo-files';
import { useMoneyFormat } from '../../money/use-money-format';
import { useDesignInsets } from '../../ui/layout/design-insets';
import { useTheme } from '../../ui/theme/theme';
import { useHomePageScroll } from '../home/home-scroll';
import { useHomePageShown } from '../home/home-page';
import { AskEntry } from './ask-entry';
import { useOpenAsk } from '../duo/spread-pane';

type Filter = 'all' | 'in' | 'out';

export function DiaryPage({ scrollRef }: {
  readonly scrollRef: AnimatedRef<Animated.ScrollView>;
}) {
  const router = useRouter();
  const { palette } = useTheme();
  const { top, bottom } = useDesignInsets();
  const money = useMoneyFormat();
  const snap = useMoney();
  const onScroll = useHomePageScroll('diary');
  const shown = useHomePageShown();
  const openAsk = useOpenAsk();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [limit, setLimit] = useState(60);

  const read = useCallback(
    (store: MoneyStore) => readSpendsBetween(store, '1900-01-01', snap.today),
    [snap.today],
  );
  const data = useStoreQuery(read);
  const query = search.trim().toLocaleLowerCase();

  const rows = [...(data ?? [])]
    .filter(s => s.status === 'kept' || s.status === 'caught' || s.status === 'pending')
    .filter(s => filter === 'all' ||
      (filter === 'in' ? s.direction === 'in' : s.direction !== 'in'))
    .filter(s => !query ||
      (s.merchant ?? '').toLocaleLowerCase().includes(query) ||
      String(s.amount).includes(query))
    .sort((a, b) => b.at.localeCompare(a.at));

  const days = [...new Set(rows.slice(0, limit).map(s => s.day))];

  return (
    <Animated.ScrollView
      ref={scrollRef}
      onScroll={onScroll}
      scrollEventThrottle={16}
      scrollsToTop={shown}
      contentInsetAdjustmentBehavior="never"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{
        paddingTop: top(64), paddingHorizontal: 16,
        paddingBottom: bottom(124), gap: 16,
      }}>
      <Text style={{ fontSize: 32, fontWeight: '700', color: palette.ink }}>
        Nhật ký
      </Text>

      <TextInput value={search}
        onChangeText={value => { setSearch(value); setLimit(60); }}
        placeholder="Tìm giao dịch..."
        placeholderTextColor={palette.inkSoft}
        style={{ backgroundColor: palette.cell, borderRadius: 18,
          paddingHorizontal: 16, height: 48, color: palette.ink, fontSize: 16 }}
      />

      <View style={{ flexDirection: 'row', gap: 6 }}>
        {(['all', 'in', 'out'] as const).map((item, i) => (
          <Pressable key={item}
            onPress={() => { setFilter(item); setLimit(60); }}
            style={{ flex: 1, padding: 12, borderRadius: 16,
              alignItems: 'center',
              backgroundColor: filter === item ? palette.glass : palette.cell }}>
            <Text style={{ color: palette.ink,
              fontWeight: filter === item ? '700' : '400' }}>
              {['Tất cả', 'Khoản thu', 'Khoản chi'][i]}
            </Text>
          </Pressable>
        ))}
      </View>

      {days.map(day => (
        <View key={day} style={{ gap: 8 }}>
          <Pressable onPress={() => router.push({ pathname: '/day', params: { day } })}
            style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 4 }}>
            <Text style={{ color: palette.ink, fontWeight: '700' }}>
              {day.split('-').reverse().join('/')}
            </Text>
            <Text style={{ color: palette.inkSoft }}>Xem ngày ›</Text>
          </Pressable>

          <View style={{ backgroundColor: palette.cell, borderRadius: 20, overflow: 'hidden' }}>
            {rows.slice(0, limit).filter(s => s.day === day).map(s => (
              <Pressable key={s.id} onPress={() => router.push('/spend/' + s.id)}
                style={{ padding: 12, flexDirection: 'row', alignItems: 'center',
                  gap: 12, borderBottomWidth: 0.5, borderBottomColor: palette.hair }}>
                {s.photo ? (
                  <Image source={{ uri: photoUri(s.photo) }}
                    style={{ width: 48, height: 48, borderRadius: 12 }} />
                ) : (
                  <View style={{ width: 48, height: 48, borderRadius: 12,
                    backgroundColor: palette.glass, alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={{ fontSize: 22, color: palette.ink }}>
                      {s.direction === 'in' ? '+' : '−'}
                    </Text>
                  </View>
                )}
                <View style={{ flex: 1, gap: 4 }}>
                  <Text numberOfLines={1} style={{ color: palette.ink, fontWeight: '600' }}>
                    {s.merchant || 'Giao dịch'}
                  </Text>
                  <Text numberOfLines={1} style={{ color: palette.inkSoft, fontSize: 12 }}>
                    {snap.categories.find(c => c.id === s.categoryId)?.name ?? 'Khác'}
                    {s.status !== 'kept' ? ' · Chờ xác nhận' : ''}
                  </Text>
                </View>
                <Text style={{ fontWeight: '700', fontSize: 15,
                  color: s.direction === 'in' ? '#269c68' : '#dc6464' }}>
                  {s.direction === 'in' ? '+' : '−'}{money.full(s.amount)}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      ))}

      {rows.length === 0 ? (
        <Text style={{ color: palette.inkSoft, textAlign: 'center', padding: 28 }}>
          {data === null ? 'Đang tải...' : 'Không có giao dịch'}
        </Text>
      ) : null}

      {rows.length > limit ? (
        <Pressable onPress={() => setLimit(v => v + 60)}
          style={{ padding: 16, alignItems: 'center', borderRadius: 18,
            backgroundColor: palette.cell }}>
          <Text style={{ color: palette.ink }}>Xem thêm</Text>
        </Pressable>
      ) : null}

      <AskEntry onAsk={openAsk} />
    </Animated.ScrollView>
  );
}
