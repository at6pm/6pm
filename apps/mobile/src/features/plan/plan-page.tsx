import Animated, {
  type AnimatedRef,
} from 'react-native-reanimated';

import { useDesignInsets } from '../../ui/layout/design-insets';
import { useHomePageScroll } from '../home/home-scroll';
import { SpendingReport } from './spending-report';

export interface PlanPageProps {
  readonly scrollRef: AnimatedRef<Animated.ScrollView>;
  readonly active?: boolean;
}

export function PlanPage({ scrollRef, active = true }: PlanPageProps) {
  const { top } = useDesignInsets();
  const onScroll = useHomePageScroll('plan');

  return (
    <Animated.ScrollView
      ref={scrollRef}
      onScroll={onScroll}
      scrollEventThrottle={16}
      scrollsToTop={active}
      contentInsetAdjustmentBehavior="never"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{
        paddingTop: top(62),
        paddingHorizontal: 16,
        paddingBottom: 124,
        gap: 14,
      }}
    >
      <SpendingReport />
    </Animated.ScrollView>
  );
}
