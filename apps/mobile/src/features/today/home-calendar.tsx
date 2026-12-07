import { useCallback, useMemo, useState } from 'react';
import { readSpendsBetween, useStoreQuery } from '../../data/diary-queries';
import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useMoney } from '../../data/money-provider';
import { useI18n } from '../../i18n/i18n';
import { PHOTO_NAME } from '@6pm/domain';
import { SpendThumbnail } from '../../ui/spend-thumbnail';
import { useTheme } from '../../ui/theme/theme';
import { useMoneyFormat } from '../../money/use-money-format';

const EMPTY_SPENDS: Awaited<ReturnType<typeof readSpendsBetween>> = [];

function dateOf(day: string) {
  return new Date(day + 'T12:00:00');
}

function keyOf(date: Date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
}

function addDays(date: Date, by: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + by);
  return next;
}

export function HomeCalendar() {
  const router = useRouter();
  const snap = useMoney();
  const { language } = useI18n();
  const { palette } = useTheme();
  const money = useMoneyFormat();
  const [offset, setOffset] = useState(0);


  const base = dateOf(snap.today);
  const anchor = new Date(
    base.getFullYear(),
    base.getMonth() + offset,
    1,
    12
  );

  const first = addDays(anchor, -((anchor.getDay() + 6) % 7));
  const count = Math.ceil(
    (
      ((anchor.getDay() + 6) % 7) +
      new Date(anchor.getFullYear(), anchor.getMonth() + 1, 0).getDate()
    ) / 7
  ) * 7;

  const days = Array.from({ length: count }, (_, i) => addDays(first, i));

  const from = keyOf(first);
  const to = keyOf(addDays(first, count - 1));

  const rangeKey = `${from}:${to}`;

  const query = useCallback(
    async (store: Parameters<typeof readSpendsBetween>[0]) => {
      const [spends, links] = await Promise.all([
        readSpendsBetween(store, from, to),
        store.db.getAllAsync<{ spend_id: string; name: string }>(
          `SELECT p.spend_id, p.name
           FROM spend_photos p
           JOIN spends s ON s.id = p.spend_id
           WHERE s.day >= ? AND s.day <= ?
             AND s.status = 'kept'
           ORDER BY p.spend_id, p.sort, p.name`,
          [from, to],
        ),
      ]);

      const photos: Record<string, string[]> = {};
      for (const spend of spends) {
        if (spend.photo && PHOTO_NAME.test(spend.photo)) {
          photos[spend.id] = [spend.photo];
        }
      }

      for (const link of links) {
        if (!PHOTO_NAME.test(link.name)) continue;
        const names = photos[link.spend_id] ??= [];
        if (!names.includes(link.name)) names.push(link.name);
      }

      return { rangeKey, spends, photos };
    },
    [from, to, rangeKey],
  );

  const result = useStoreQuery(query);
  const current = result?.rangeKey === rangeKey ? result : null;
  const spends = current?.spends ?? EMPTY_SPENDS;

  const byDay = useMemo(() => {
    const grouped = new Map<string, typeof spends>();
    for (const spend of spends) {
      if (spend.status !== 'kept') continue;
      const rows = grouped.get(spend.day) ?? [];
      rows.push(spend);
      grouped.set(spend.day, rows);
    }
    return grouped;
  }, [spends]);

  const monthLabel = new Intl.DateTimeFormat(language, {
    month: 'long',
    year: 'numeric',
  }).format(anchor);

  const weekdays = Array.from({ length: 7 }, (_, i) =>
    new Intl.DateTimeFormat(language, {
      weekday: 'short',
    }).format(new Date(2024, 0, 1 + i, 12)),
  );

  return (
    <View style={{
      backgroundColor: palette.cell,
      borderRadius: 22,
      padding: 8,
      gap: 8,
    }}>
      <View style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        <Pressable hitSlop={10} onPress={() => setOffset(v => v - 1)}>
          <Text style={{ color: palette.ink, fontSize: 25 }}>‹</Text>
        </Pressable>
        <Pressable onPress={() => setOffset(0)}>
          <Text style={{ color: palette.ink, fontWeight: '700', fontSize: 15 }}>
            {monthLabel}
          </Text>
        </Pressable>
        <Pressable hitSlop={10} onPress={() => setOffset(v => v + 1)}>
          <Text style={{ color: palette.ink, fontSize: 25 }}>›</Text>
        </Pressable>
      </View>

      <View style={{ flexDirection: 'row' }}>
        {weekdays.map((label, index) => (
          <Text key={index} style={{
            flex: 1, textAlign: 'center',
            color: palette.inkSoft, fontSize: 11,
          }}>{label}</Text>
        ))}
      </View>

      <View style={{ gap: 5 }}>
      {Array.from({ length: count / 7 }, (_, w) => (
        <View key={w} style={{ flexDirection: 'row' }}>
          {days.slice(w * 7, w * 7 + 7).map(date => {
            const day = keyOf(date);
            const today = day === snap.today;
            const inMonth = date.getMonth() === anchor.getMonth();
            const rows = byDay.get(day) ?? EMPTY_SPENDS;
            const names = [...new Set(rows.flatMap(
              s => current?.photos[s.id] ?? (s.photo ? [s.photo] : [])
            ))];
            const total = rows.filter(s => s.direction !== 'in')
              .reduce((sum, s) => sum + s.amount, 0);

            return (
              <Pressable key={day}
                onPress={() => {
                  if (current && rows.length === 0 && day <= snap.today) {
                    router.push({
                      pathname: '/quick-add',
                      params: { day, face: 'out' },
                    });
                  } else {
                    router.push({
                      pathname: '/day',
                      params: { day },
                    });
                  }
                }}
                style={{
                  flex: 1,
                  minWidth: 0,
                  alignItems: 'center',
                  paddingVertical: 7,
                  borderRadius: 12,
                  backgroundColor: today ? palette.tabActive : 'transparent',
                   opacity: inMonth ? 1 : 0.4,
                  gap: 4,
                }}>
                <Text style={{
                  fontSize: 13,
                  fontWeight: today ? '800' : '500',
                  color: today ? palette.accent : palette.ink,
                }}>{date.getDate()}</Text>

                <View style={{
                  height: 43, width: 40,
                  alignItems: 'center', justifyContent: 'center',
                }}>
                  {names.length ? (
                    <>
                      {names.slice(0, 2).map((name, i) => (
                        <SpendThumbnail key={name} name={name} pixels={256}
                          style={{
                            position: 'absolute',
                            width: 31, height: 35,
                            left: names.length === 1 ? 4 : i * 7,
                            top: i * 3,
                            borderRadius: 6,
                            borderWidth: 1.5,
                            borderColor: '#528bd5',
                            transform: [{ rotate: i ? '9deg' : '-7deg' }],
                          }}
                        />
                      ))}
                      {names.length > 2 ? (
                        <Text style={{
                          position: 'absolute', right: -3, bottom: -2,
                          fontSize: 9, fontWeight: '700',
                          backgroundColor: '#528bd5',
                          color: '#fff', borderRadius: 8,
                          paddingHorizontal: 3,
                        }}>+{names.length - 2}</Text>
                      ) : null}
                    </>
                  ) : (
                    <View style={{
                      width: 28, height: 28, borderRadius: 14,
                      borderWidth: 1, borderColor: palette.hair,
                      alignItems: 'center', justifyContent: 'center',
                    }}>
                      <Text style={{ color: palette.inkSoft }}>
                        {rows.length ? '•' : '+'}
                      </Text>
                    </View>
                  )}
                </View>

                <Text numberOfLines={1} adjustsFontSizeToFit
                  style={{
                    fontSize: 10, color: palette.inkSoft,
                    fontWeight: '600',
                  }}>{total ? money.short(total) : ' '}</Text>
              </Pressable>
            );
          })}
        </View>
      ))}

      </View>


    </View>
  );
}
