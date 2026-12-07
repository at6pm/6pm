import Animated, {
  type AnimatedRef,
} from 'react-native-reanimated';

import { useDesignInsets } from '../../ui/layout/design-insets';
import { useHomePageScroll } from '../home/home-scroll';
import { SpendingReport } from './spending-report';
import { View } from 'react-native';
import { useTheme } from '../../ui/theme/theme';

export interface PlanPageProps {
  readonly scrollRef: AnimatedRef<Animated.ScrollView>;
  readonly active?: boolean;
}

export function PlanPage({ scrollRef, active = true }: PlanPageProps) {
  const { top, bottom } = useDesignInsets();
  const { palette } = useTheme();
  const onScroll = useHomePageScroll('plan');

  return (
    <View style={{ flex: 1 }}>
      <View pointerEvents="none" style={{
        height: Math.max(0, top(62)),
        backgroundColor: palette.st[0],
      }} />
      <SpendingReport renderSections={(sections) => (
    <Animated.ScrollView
      ref={scrollRef}
      onScroll={onScroll}
      scrollEventThrottle={16}
      stickyHeaderIndices={[1]}
      scrollsToTop={active}
      contentInsetAdjustmentBehavior="never"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{
        paddingTop: 6,
        paddingHorizontal: 16,
        paddingBottom: bottom(124),
        gap: 14,
      }}
    >
      {sections}
    </Animated.ScrollView>
      )} />
    </View>
  );
}
