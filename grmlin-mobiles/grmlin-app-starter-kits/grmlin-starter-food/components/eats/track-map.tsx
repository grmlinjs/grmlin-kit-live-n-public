import * as React from 'react';
import { View } from 'react-native';
import Svg, { Circle, G, Line, Path, Rect } from 'react-native-svg';

import { useColorScheme } from '@/lib/useColorScheme';

// The route, drawn (no map service, no keys): a few streets, the road from the
// restaurant to the door, and the rider moving along it. A real app puts a map
// here (react-native-maps) with the rider's live position.

// The route as points on a 0–1 grid, along the streets.
const ROUTE: [number, number][] = [
  [0.14, 0.2],
  [0.42, 0.2],
  [0.42, 0.55],
  [0.72, 0.55],
  [0.72, 0.82],
  [0.88, 0.82],
];

function along(points: [number, number][], t: number): [number, number] {
  const seg = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i]![0], p[1] - points[i]![1]));
  let left = seg.reduce((s, l) => s + l, 0) * Math.max(0, Math.min(1, t));
  for (let i = 0; i < seg.length; i++) {
    if (left <= seg[i]!) {
      const k = seg[i]! ? left / seg[i]! : 0;
      const a = points[i]!;
      const b = points[i + 1]!;
      return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    }
    left -= seg[i]!;
  }
  return points.at(-1)!;
}

export function TrackMap({ ride, height = 220 }: { /** 0 at the restaurant, 1 at the door. */ ride: number; height?: number }) {
  const { colors } = useColorScheme();
  const [width, setWidth] = React.useState(0);
  const X = (x: number) => x * width;
  const Y = (y: number) => y * height;
  const path = ROUTE.map(([x, y], i) => `${i ? 'L' : 'M'}${X(x)},${Y(y)}`).join(' ');
  // In pixels, so the rider and the green line agree on how far along it is.
  const pts = ROUTE.map(([x, y]) => [X(x), Y(y)] as [number, number]);
  const length = pts.slice(1).reduce((sum, [x, y], i) => sum + Math.hypot(x - pts[i]![0], y - pts[i]![1]), 0);
  const [rx, ry] = along(pts, ride);
  const [sx, sy] = ROUTE[0]!;
  const [ex, ey] = ROUTE.at(-1)!;

  return (
    <View style={{ height }} className="overflow-hidden rounded-card bg-muted" onLayout={(e) => setWidth(e.nativeEvent.layout.width)} accessibilityLabel="Map of your rider's route">
      {width ? (
        <Svg width={width} height={height}>
          {/* Blocks and streets. */}
          {[0.08, 0.3, 0.58, 0.8].map((x) =>
            [0.06, 0.34, 0.66].map((y) => <Rect key={`${x}${y}`} x={X(x)} y={Y(y)} width={X(0.17)} height={Y(0.22)} rx={6} fill={colors.card} opacity={0.6} />)
          )}
          {[0.2, 0.55, 0.82].map((y) => (
            <Line key={`h${y}`} x1={0} x2={width} y1={Y(y)} y2={Y(y)} stroke={colors.background} strokeWidth={10} />
          ))}
          {[0.14, 0.42, 0.72, 0.88].map((x) => (
            <Line key={`v${x}`} x1={X(x)} x2={X(x)} y1={0} y2={height} stroke={colors.background} strokeWidth={10} />
          ))}
          {/* The road: grey to come, green done. */}
          <Path d={path} stroke={colors.mutedForeground} strokeWidth={4} strokeDasharray="2 8" strokeLinecap="round" fill="none" />
          <Path d={path} stroke={colors.primary} strokeWidth={5} fill="none" strokeLinejoin="round" strokeLinecap="round" strokeDasharray={`${ride * length} ${length}`} />
          {/* Restaurant and home. */}
          <Circle cx={X(sx)} cy={Y(sy)} r={9} fill={colors.foreground} />
          <Circle cx={X(sx)} cy={Y(sy)} r={4} fill={colors.background} />
          <G>
            <Circle cx={X(ex)} cy={Y(ey)} r={11} fill={colors.brandText} />
            <Circle cx={X(ex)} cy={Y(ey)} r={4} fill={colors.background} />
          </G>
          {/* The rider. */}
          <Circle cx={rx} cy={ry} r={16} fill={colors.primary} opacity={0.25} />
          <Circle cx={rx} cy={ry} r={9} fill={colors.primary} stroke={colors.background} strokeWidth={3} />
        </Svg>
      ) : null}
    </View>
  );
}
