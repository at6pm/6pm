import { Canvas, Circle, Path, Skia } from '@shopify/react-native-skia';
import { Text, View } from 'react-native';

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

          if (sweep >= 359.999) {
            return (
              <Circle
                key={i}
                cx={center}
                cy={center}
                r={radius}
                color={slice.color}
                style="stroke"
                strokeWidth={stroke}
              />
            );
          }

          const path = Skia.Path.Make();
          path.addArc(
            Skia.XYWHRect(
              center - radius,
              center - radius,
              radius * 2,
              radius * 2,
            ),
            start,
            sweep,
          );

          return (
            <Path
              key={i}
              path={path}
              color={slice.color}
              style="stroke"
              strokeWidth={stroke}
            />
          );
        })}
      </Canvas>
      <View pointerEvents="none" style={{
        width: 132,
        alignItems: 'center',
        gap: 5,
      }}>
        <Text style={{ color: palette.inkSoft, fontSize: 12 }}>
          {label}
        </Text>
        <Text numberOfLines={1} adjustsFontSizeToFit style={{
          color: palette.ink,
          fontSize: 23,
          fontWeight: '700',
        }}>
          {formatted}
        </Text>
      </View>
    </View>
  );
}
