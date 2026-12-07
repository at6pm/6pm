import { useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import Animated, {
  FadeIn,
  FadeOut,
  LayoutAnimationConfig,
  LinearTransition,
} from 'react-native-reanimated';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { LocalDate } from '@6pm/domain';

import { notDailyOf, readDayRecords, useStoreQuery } from '../../data/diary-queries';
import { SpendThumbnail } from '../../ui/spend-thumbnail';
import { CategoryTile } from '../../ui/category-tile';
import { useMoneyActions, useMoneySelector } from '../../data/money-provider';
import type { MoneySnapshot, MoneyStore } from '../../data/money-store';
import { useI18n } from '../../i18n/i18n';
import { useMoneyFormat } from '../../money/use-money-format';
import { easeInOut } from '../../ui/motion/curves';
import { Symbol } from '../../ui/icons/symbol';
import { PressScale } from '../../ui/primitives/press-scale';
import { useTheme } from '../../ui/theme/theme';
import { body, tabular } from '../../ui/type/fonts';
import { useOfferUndo } from '../../ui/undo/undo-host';
import { useRunAction } from '../companion/use-run-action';
import { SpendRow } from '../today/spend-row';
import { useFromJarLabel, useSpendLabels } from '../today/use-spend-rows';
import { dayRecordsOf, dayRowViews } from './day-records';
import { useDiaryDates } from './diary-dates';
import { jarLinesOf } from './jar-lines';

/** The card closing up as a row leaves it, as Today's list does. */
const rowLayout = LinearTransition.duration(200).easing(easeInOut);
const cardLayout = LinearTransition.springify().damping(22).stiffness(240);
const rowExit = FadeOut.duration(150);
const lineEnter = FadeIn.duration(200);
/** The jar lines sit under the rows' text: 16 pt inset, a 38 pt tile, a 12 pt gap. */
const TEXT_INSET = 66;

const categoriesOf = (snap: MoneySnapshot) => snap.categories;

/**
 * A filed day, opened from its Diary receipt: the date and total as the receipt prints them, then
 * every record of the day as Today lists its own. A tap opens a record's Details, where its
 * amount, category and name change and it can be deleted; a left swipe deletes it with an undo.
 * Payments voided since show struck through and do nothing. Nothing is added to a past day here.
 */
export function DaySheet({ day }: { readonly day: LocalDate }) {
  const router = useRouter();
  const safe = useSafeAreaInsets();
  const { palette } = useTheme();
  const { t, language } = useI18n();
  const [grid, setGrid] = useState(true);
  const today = useMoneySelector(snap => snap.today);
  const money = useMoneyFormat();
  const dates = useDiaryDates();
  const labels = useSpendLabels();
  const fromJar = useFromJarLabel();
  const categories = useMoneySelector(categoriesOf);
  const actions = useMoneyActions();
  const run = useRunAction();
  const offerUndo = useOfferUndo();
  // Follows every write, so an edit in Details or a delete here shows as the sheet comes back.
  const read = useCallback((store: MoneyStore) => readDayRecords(store, day), [day]);
  const data = useStoreQuery(read);
  const notDaily = useMemo(() => notDailyOf({ categories }), [categories]);

  const records = data ? dayRecordsOf(data, notDaily) : null;
  const views =
    data && records
      ? dayRowViews(records, data.givenBack, categories, labels, {
          back: (d) => t('moneyIn.diary.back', { date: dates.dayMonth(d).toLocaleUpperCase() }),
          voided: (why) => t(why === 'failed' ? 'diary.voided.failed' : 'diary.voided.reversal'),
        })
      : null;
  const jarLines = records ? jarLinesOf(records.kept, notDaily, fromJar) : [];

  const totalSpent = records?.kept
    .filter(row => row.direction !== 'in')
    .reduce((sum, row) => sum + row.amount, 0) ?? 0;

  const add = () => router.push({
    pathname: '/quick-add',
    params: { day, face: 'out' },
  });

  const open = (id: string) => router.push(`/spend/${id}`);
  const remove = (id: string) => {
    const name = records?.records.find((s) => s.id === id)?.merchant ?? '';
    void run(() => actions.setStatus(id, 'deleted')).then((saved) => {
      if (!saved) return;
      offerUndo(
        t('undo.deleted', { name }),
        t('undo.action'),
        () => void run(() => actions.undo(id)),
      );
    });
  };
  const confirm = (id: string) => void run(() => actions.setStatus(id, 'kept'));

  return (
    <View style={{
      flex: 1,
      backgroundColor: palette.sheetSolid,
      paddingTop: safe.top,
    }}>
      <View style={{
        height: 56,
        paddingHorizontal: 16,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
      }}>
        <PressScale
          accessibilityRole="button"
          accessibilityLabel={t('common.done')}
          onPress={() => {
            if (router.canGoBack()) router.back();
            else router.replace('/');
          }}
          style={{
            width: 44,
            height: 44,
            borderRadius: 22,
            backgroundColor: palette.chipBg,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Symbol name="close" size={24} color={palette.ink} />
        </PressScale>

        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          style={{
            ...body(18, 650),
            flex: 1,
            color: palette.ink,
            textAlign: 'center',
          }}
        >
          {dates.stamp(day)}
        </Text>

        <View style={{ width: 44 }} />
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentInsetAdjustmentBehavior="never"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingTop: 8,
          paddingBottom: safe.bottom + 110,
          gap: 10,
        }}
      >
      {records && views && data ? (
        // Rows fade in only when they come later, never as the sheet opens.
        <LayoutAnimationConfig skipEntering>
          <View style={{ alignItems: 'center', gap: 8, paddingVertical: 12 }}>
            <Text style={{ ...body(14), color: palette.inkSoft }}>
              {language === 'vi' ? 'Tổng chi trong ngày' : 'Daily expenses'}
            </Text>
            <Text style={{
              ...body(34, 700),
              ...tabular,
              color: palette.dark ? '#ff8585' : '#d74747',
            }}>
              {money.full(totalSpent)}
            </Text>

            <View style={{
              flexDirection: 'row',
              backgroundColor: palette.chipBg,
              borderRadius: 14,
              padding: 4,
              gap: 4,
            }}>
              {[true, false].map(value => (
                <Pressable
                  key={String(value)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: grid === value }}
                  onPress={() => setGrid(value)}
                  style={{
                    paddingVertical: 9,
                    paddingHorizontal: 18,
                    borderRadius: 11,
                    backgroundColor: grid === value
                      ? palette.btnBg
                      : 'transparent',
                  }}
                >
                  <Text style={{
                    ...body(14, 600),
                    color: grid === value ? palette.btnFg : palette.ink,
                  }}>
                    {value
                      ? (language === 'vi' ? '▦  Lưới ảnh' : '▦  Grid')
                      : (language === 'vi' ? '☰  Danh sách' : '☰  List')}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {grid ? (
            <View style={{
              flexDirection: 'row',
              flexWrap: 'wrap',
              gap: '2%',
            }}>
              {views.rows.map(row => {
                const spend = records.records.find(item => item.id === row.id);
                const category = categories.find(item => item.id === spend?.categoryId);
                return (
                  <Pressable
                    key={row.id}
                    accessibilityRole="button"
                    accessibilityLabel={`${row.name}, ${row.amount}`}
                    onPress={() => open(row.id)}
                    style={{
                      width: '32%',
                      aspectRatio: 1,
                      borderRadius: 15,
                      overflow: 'hidden',
                      backgroundColor: palette.cell,
                      opacity: row.skipped ? 0.5 : 1,
                    }}
                  >
                    {row.photo ? (
                      <SpendThumbnail
                        name={row.photo}
                        pixels={512}
                        resizeMode="cover"
                        style={{
                          position: 'absolute',
                          width: '100%',
                          height: '100%',
                        }}
                      />
                    ) : (
                      <View style={{
                        flex: 1,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}>
                        <CategoryTile
                          icon={row.icon}
                          hue={row.hue}
                          size={44}
                          radius={14}
                          glyph={24}
                        />
                      </View>
                    )}

                    <View style={{
                      position: 'absolute',
                      top: 6,
                      left: 6,
                      right: 6,
                      alignItems: 'flex-start',
                    }}>
                      <Text numberOfLines={1} style={{
                        ...body(10, 650),
                        color: row.photo ? '#fff' : palette.ink,
                        backgroundColor: row.photo
                          ? 'rgba(0,0,0,.65)'
                          : palette.chipBg,
                        paddingHorizontal: 6,
                        paddingVertical: 4,
                        borderRadius: 7,
                        maxWidth: '100%',
                      }}>
                        {category?.name ?? row.name}
                      </Text>
                    </View>

                    <View style={{
                      position: 'absolute',
                      bottom: 0,
                      left: 0,
                      right: 0,
                      padding: 7,
                      backgroundColor: row.photo
                        ? 'rgba(0,0,0,.65)'
                        : palette.chipBg,
                    }}>
                      <Text
                        numberOfLines={1}
                        adjustsFontSizeToFit
                        style={{
                          ...body(14, 700),
                          ...tabular,
                          textAlign: 'center',
                          color: row.photo ? '#fff' : palette.ink,
                        }}
                      >
                        {row.amount}
                      </Text>
                      {row.tag ? (
                        <Text numberOfLines={1} style={{
                          fontSize: 9,
                          textAlign: 'center',
                          color: row.photo ? '#fff' : palette.inkSoft,
                        }}>
                          {row.tag}
                        </Text>
                      ) : null}
                    </View>
                  </Pressable>
                );
              })}
            </View>
          ) : null}

          <Animated.View
            layout={cardLayout}
            style={{
              borderRadius: 26,
              backgroundColor: palette.cell,
              boxShadow: palette.cardShadow,
              overflow: 'hidden',
            }}
          >
            {views.rows.length === 0 && views.voided.length === 0 ? (
              <Animated.Text
                entering={lineEnter}
                style={{ ...body(15), lineHeight: 21.75, color: palette.inkSoft, padding: 18 }}
              >
                {t('diary.day.empty')}
              </Animated.Text>
            ) : null}
            {!grid ? views.rows.map((row) => (
              <Animated.View key={row.id} layout={rowLayout} exiting={rowExit}>
                <SpendRow
                  row={row}
                  confirmLabel={t('today.row.confirm')}
                  deleteLabel={t('today.row.delete')}
                  editLabel={t('details.edit')}
                  photoLabel={t('photo.kept')}
                  onConfirm={confirm}
                  onDelete={remove}
                  onOpen={open}
                />
              </Animated.View>
            )) : null}
            {/* Under every spend: the lines add up to what the day counted, as on the receipt. */}
            {jarLines.map((line) => (
              <Animated.View
                key={`jar-${line.potId}`}
                layout={rowLayout}
                entering={lineEnter}
                exiting={rowExit}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 10,
                  marginLeft: TEXT_INSET,
                  paddingRight: 16,
                  paddingVertical: 12,
                  borderTopWidth: 0.5,
                  borderTopColor: palette.hair,
                }}
              >
                <Text
                  numberOfLines={1}
                  style={{ ...body(15, 500), color: palette.inkSoft, flex: 1, minWidth: 0 }}
                >
                  {line.label}
                </Text>
                <Text style={{ ...body(16, 600), ...tabular, color: palette.inkSoft }}>
                  {`−${money.full(line.amount)}`}
                </Text>
              </Animated.View>
            ))}
            {views.voided.map((row) => (
              <Animated.View key={`voided-${row.id}`} layout={rowLayout} exiting={rowExit}>
                <SpendRow
                  still
                  row={row}
                  confirmLabel={t('today.row.confirm')}
                  deleteLabel={t('today.row.delete')}
                  editLabel={t('details.edit')}
                  photoLabel={t('photo.kept')}
                  onConfirm={confirm}
                  onDelete={remove}
                  onOpen={open}
                />
              </Animated.View>
            ))}
          </Animated.View>



          {!grid && views.rows.length > 0 ? (
            <Animated.Text
              layout={rowLayout}
              style={{ ...body(13), color: palette.inkSoft, textAlign: 'center', paddingTop: 4 }}
            >
              {t('diary.day.hint')}
            </Animated.Text>
          ) : null}
        </LayoutAnimationConfig>
      ) : null}
      </ScrollView>

      {day && day <= today ? (
        <PressScale
          accessibilityRole="button"
          accessibilityLabel={language === 'vi'
            ? 'Thêm giao dịch'
            : 'Add transaction'}
          onPress={add}
          style={{
            position: 'absolute',
            right: 18,
            bottom: safe.bottom + 18,
            width: 58,
            height: 58,
            borderRadius: 29,
            backgroundColor: palette.btnBg,
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: palette.cardShadow,
            zIndex: 10,
          }}
        >
          <Symbol name="add" size={28} color={palette.btnFg} />
        </PressScale>
      ) : null}
    </View>
  );
}
