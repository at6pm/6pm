import { useCallback, useEffect, useState } from 'react';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { scheduleOnRN } from 'react-native-worklets';
import { readSpendsBetween, useStoreQuery } from '../../data/diary-queries';
import { Image, Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useMoney, useMoneyActions } from '../../data/money-provider';
import { photoUri } from '../../data/device-photo-files';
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
  const actions = useMoneyActions();
  const { palette } = useTheme();
  const money = useMoneyFormat();
  const [expanded, setExpanded] = useState(false);
  const [offset, setOffset] = useState(0);
  const [photos, setPhotos] = useState<Record<string, string[]>>({});

  const base = dateOf(snap.today);
  const anchor = expanded
    ? new Date(base.getFullYear(), base.getMonth() + offset, 1, 12)
    : addDays(base, offset * 7);

  const first = addDays(anchor, -((anchor.getDay() + 6) % 7));
  const count = expanded
    ? Math.ceil(
        (((anchor.getDay() + 6) % 7) +
          new Date(anchor.getFullYear(), anchor.getMonth() + 1, 0).getDate()) / 7
      ) * 7
    : 7;

  const days = Array.from({ length: count }, (_, i) => addDays(first, i));

  const from = keyOf(first);
  const to = keyOf(addDays(first, count - 1));

  const query = useCallback(
    (store: Parameters<typeof readSpendsBetween>[0]) =>
      readSpendsBetween(store, from, to),
    [from, to],
  );

  const result = useStoreQuery(query);
  const spends = result ?? EMPTY_SPENDS;

  const changePeriod = (by: number) => {
    setOffset(v => v + by);
  };

  const changeExpanded = (value: boolean) => {
    setExpanded(value);
    setOffset(0);
  };

  const swipe = Gesture.Pan()
    .activeOffsetX([-10, 10])
    .failOffsetY([-12, 12])
    .onEnd(e => {
      if (Math.abs(e.translationX) > 35) {
        scheduleOnRN(changePeriod, e.translationX < 0 ? 1 : -1);
      }
    });

  const drag = Gesture.Pan()
    .activeOffsetY([-8, 8])
    .onEnd(e => {
      if (Math.abs(e.translationY) > 20) {
        scheduleOnRN(changeExpanded, e.translationY > 0);
      }
    });

  useEffect(() => {
    let active = true;
    void Promise.all(
      spends
        .filter(s => s.status !== 'deleted')
        .map(async s => [s.id, await actions.listPhotos(s.id)] as const)
    ).then(entries => {
      if (active) setPhotos(Object.fromEntries(entries));
    }).catch(() => {});
    return () => { active = false; };
  }, [spends, actions]);

  return (
    <View style={{
      backgroundColor: palette.cell,
      borderRadius: 22,
      padding: 10,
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
            Tháng {anchor.getMonth() + 1}, {anchor.getFullYear()}
          </Text>
        </Pressable>
        <Pressable hitSlop={10} onPress={() => setOffset(v => v + 1)}>
          <Text style={{ color: palette.ink, fontSize: 25 }}>›</Text>
        </Pressable>
      </View>

      <View style={{ flexDirection: 'row' }}>
        {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(label => (
          <Text key={label} style={{
            flex: 1, textAlign: 'center',
            color: palette.inkSoft, fontSize: 11,
          }}>{label}</Text>
        ))}
      </View>

      <GestureDetector gesture={swipe}>
      <View collapsable={false}>
      {Array.from({ length: count / 7 }, (_, w) => (
        <View key={w} style={{ flexDirection: 'row' }}>
          {days.slice(w * 7, w * 7 + 7).map(date => {
            const day = keyOf(date);
            const today = day === snap.today;
            const rows = spends.filter(
              s => s.day === day && s.status === 'kept'
            );
            const names = [...new Set(rows.flatMap(
              s => photos[s.id] ?? (s.photo ? [s.photo] : [])
            ))];
            const total = rows.filter(s => s.direction !== 'in')
              .reduce((sum, s) => sum + s.amount, 0);

            return (
              <Pressable key={day}
                onPress={() => {
                  if (rows.length === 0 && day <= snap.today) {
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
                  paddingVertical: 5,
                  borderRadius: 12,
                  backgroundColor: today ? palette.tabActive : 'transparent',
                  gap: 4,
                }}>
                <Text style={{
                  fontSize: 13,
                  fontWeight: today ? '800' : '500',
                  color: today ? palette.accent : palette.ink,
                }}>{date.getDate()}</Text>

                <View style={{
                  height: 35, width: 35,
                  alignItems: 'center', justifyContent: 'center',
                }}>
                  {names.length ? (
                    <>
                      {names.slice(0, 2).map((name, i) => (
                        <Image key={name} source={{ uri: photoUri(name) }}
                          style={{
                            position: 'absolute',
                            width: 27, height: 29,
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
                      width: 24, height: 24, borderRadius: 12,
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
      </GestureDetector>

      <GestureDetector gesture={drag}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={expanded ? 'Thu gọn lịch' : 'Mở rộng lịch'}
        onPress={() => {
          setExpanded(v => !v);
          setOffset(0);
        }}
        style={{ alignItems: 'center', paddingVertical: 10 }}>
        <View style={{
          width: 34, height: 4, borderRadius: 2,
          backgroundColor: palette.inkSoft, opacity: 0.5,
        }} />
      </Pressable>
      </GestureDetector>
    </View>
  );
}
