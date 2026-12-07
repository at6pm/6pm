import { memo } from 'react';
import { Text, View } from 'react-native';

import type { DailyNumber } from '@6pm/domain';

import { useI18n } from '../../i18n/i18n';
import { useClock } from '../../ui/theme/clock';
import { useTheme } from '../../ui/theme/theme';
import { body } from '../../ui/type/fonts';
import type { HomeTab } from './home-tabs';
import { TopNav } from './top-nav';

/**
 * What the compact bar shows: on Today, a mini hero (the number, how much is used) with the
 * meter as a 3 pt line; on Plan and Diary, the page title and its context line.
 */
export const HomeTopNav = memo(function HomeTopNav({
  edge,
  tab,
  onPressTop,
}: {
  /** What the bar leaves clear on the right (see `TopNav`). */
  readonly edge: number;
  readonly tab: HomeTab;
  readonly day: DailyNumber;
  readonly onPressTop: () => void;
}) {
  const { palette } = useTheme();
  const { weekday, dayMonth } = useI18n();
  const { dayDate } = useClock();
  if (tab === 'today') {
    return (
      <TopNav onPressTop={onPressTop} edge={edge}>
        <View style={{
          minHeight: 44,
          alignItems: 'center',
          justifyContent: 'center',
          gap: 2,
        }}>
          <Text style={{
            ...body(12, 600),
            color: palette.inkSoft,
            textTransform: 'uppercase',
          }}>
            {weekday(dayDate)}
          </Text>
          <Text style={{
            ...body(18, 700),
            color: palette.ink,
          }}>
            {dayMonth(dayDate)}
          </Text>
        </View>
      </TopNav>
    );
  }

  return null;
});
