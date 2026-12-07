import { Canvas, Circle, Path, Skia } from '@shopify/react-native-skia';
import { Text, View } from 'react-native';
import { useEffect } from 'react';
import {
  Easing,
  ReduceMotion,
  useDerivedValue,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { body } from '../../ui/type/fonts';
import { useTheme } from '../../ui/theme/theme';

interface Slice {
  readonly amount: number;
  readonly color: string;
}

export function ReportDonut({
  slices,
  total,
  label,
  formatted,
}: {
  readonly slices: readonly Slice[];
  readonly total: number;
  readonly label: string;
  readonly formatted: string;
}) {
  const { palette } = useTheme();
  const size = 208;
  const center = size / 2;
  const radius = 82;
  const stroke = 27;
  let angle = -90;
  const progress = useSharedValue(0);
  const signature = slices.map(s => `${s.amount}:${s.color}`).join('|');

  useEffect(() => {
    progress.set(0);
    progress.set(withTiming(1, {
      duration: 650,
      easing: Easing.out(Easing.cubic),
      reduceMotion: ReduceMotion.System,
    }));
  }, [signature, total, progress]);

  return (
    <View style={{
      width: size,
      height: size,
      alignSelf: 'center',
      alignItems: 'center',
      justifyContent: 'center',
    }}>
      <Canvas style={{
        position: 'absolute',
        width: size,
        height: size,
      }}>
        <Circle
          cx={center}
          cy={center}
          r={radius}
          color={palette.chipBg}
          style="stroke"
          strokeWidth={stroke}
        />
        {slices.filter(s => s.amount > 0).map((slice, i) => {
          const sweep = slice.amount / total * 360;
          const start = angle;
          angle += sweep;

          return (
            <AnimatedSlice
              key={i}
              start={start}
              sweep={sweep}
              center={center}
              radius={radius}
              stroke={stroke}
              color={slice.color}
              progress={progress}
            />
          );
        })}
      </Canvas>
      <View pointerEvents="none" style={{
        width: 132,
        alignItems: 'center',
        gap: 5,
      }}>
        <Text style={{ color: palette.inkSoft, ...body(12) }}>
          {label}
        </Text>
        <Text numberOfLines={1} adjustsFontSizeToFit style={{
          color: palette.ink,
          ...body(23, 700),
        }}>
          {formatted}
        </Text>
      </View>
    </View>
  );
}

function AnimatedSlice({
  start, sweep, center, radius, stroke, color, progress,
}: {
  readonly start: number;
  readonly sweep: number;
  readonly center: number;
  readonly radius: number;
  readonly stroke: number;
  readonly color: string;
  readonly progress: ReturnType<typeof useSharedValue<number>>;
}) {
  const path = useDerivedValue(() => {
    const p = Skia.Path.Make();
    const visible = Math.max(
      0,
      Math.min(sweep, progress.value * 360 - (start + 90)),
    );
    if (visible <= 0) return p;

    if (visible >= 359.999) {
      p.addCircle(center, center, radius);
    } else {
      p.addArc(
        Skia.XYWHRect(
          center - radius,
          center - radius,
          radius * 2,
          radius * 2,
        ),
        start,
        visible,
      );
    }
    return p;
  });

  return (
    <Path
      path={path}
      color={color}
      style="stroke"
      strokeWidth={stroke}
    />
  );
}
