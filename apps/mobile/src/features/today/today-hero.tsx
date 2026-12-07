import { HomeCalendar } from './home-calendar';
import { Text, View } from 'react-native';


import { useI18n } from '../../i18n/i18n';
import { useHeaderMeasure, type HeaderShape } from '../home/header-measure';
import { TravelPill } from '../travel/travel-pill';
import { useNewYear } from '../pots/use-new-year';
import { SeasonKicker } from './season-kicker';
import { useDesignInsets } from '../../ui/layout/design-insets';
import { GlassButton } from '../../ui/primitives/glass-button';
import { useClock } from '../../ui/theme/clock';
import { useTheme } from '../../ui/theme/theme';
import { body } from '../../ui/type/fonts';


/** Today's date and buttons, for the sky to clear its textures from under the words. */
const HEADER: HeaderShape = {
  parents: { row: 'block', date: 'row', weekday: 'date', day: 'date', buttons: 'row' },
  texts: ['weekday', 'day'],
  title: 'day',
  button: 'buttons',
  padRight: 22,
};

export function TodayHero({
  onSettings,
}: {
  readonly onSettings: () => void;
}) {
  const { palette } = useTheme();
  const { dayDate } = useClock();
  const { t, weekday, dayMonth } = useI18n();
  // On the iPhone Duo, Settings and Add live in the side rail.
  const { top, rail } = useDesignInsets();
  const measure = useHeaderMeasure('today', HEADER);
  const season = useNewYear();

  return (
    <View
      onLayout={measure.layout('block')}
      style={{
        paddingTop: top(50),
        paddingHorizontal: 12,
        paddingBottom: 18,
        gap: 14,
      }}
    >
      <View
        onLayout={measure.layout('row')}
        style={{
          flexDirection: 'row',
          // The countdown's lanterns hang below the buttons' line, as the canvas draws them.
          alignItems: season.day ? 'flex-start' : 'center',
          justifyContent: 'space-between',
        }}
      >
        <View onLayout={measure.layout('date')} style={{ gap: 1, flexShrink: 1 }}>
          {season.day && season.tradition ? (
            // In the Lunar New Year season the date gives way to the countdown and its lanterns.
            <SeasonKicker
              day={season.day}
              tradition={season.tradition}
              festival={season.festival}
              onLayout={measure.layout('day')}
              onTextLayout={measure.lines('day')}
            />
          ) : (
            <>
              <Text
                onLayout={measure.layout('weekday')}
                onTextLayout={measure.lines('weekday')}
                style={{
                  ...body(13, 600, 0.06),
                  textTransform: 'uppercase',
                  color: palette.inkSoft,
                }}
              >
                {weekday(dayDate)}
              </Text>
              <Text
                onLayout={measure.layout('day')}
                onTextLayout={measure.lines('day')}
                style={{ ...body(18, 700, -0.02), color: palette.ink }}
              >
                {dayMonth(dayDate)}
              </Text>
            </>
          )}
          <TravelPill />
        </View>
        {rail > 0 ? null : (
          <View onLayout={measure.layout('buttons')} style={{ flexDirection: 'row', gap: 8 }}>
            <GlassButton icon="tune" label={t('home.settings')} onPress={onSettings} />
          </View>
        )}
      </View>

      <HomeCalendar />

    </View>
  );
}
