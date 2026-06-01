import React, { forwardRef, useEffect, useImperativeHandle, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

const PARTICLES = [
  // inner ring
  { angle: -1.57, dist:  78, w: 11, h: 5 },
  { angle: -1.15, dist:  70, w:  9, h: 4 },
  { angle: -1.97, dist:  70, w:  9, h: 4 },
  { angle: -0.78, dist:  68, w:  8, h: 4 },
  { angle: -2.36, dist:  68, w:  8, h: 4 },
  { angle: -0.40, dist:  65, w:  8, h: 4 },
  { angle: -2.74, dist:  65, w:  8, h: 4 },
  // outer ring
  { angle: -1.57, dist: 148, w: 18, h: 7 },
  { angle: -1.15, dist: 132, w: 16, h: 6 },
  { angle: -1.97, dist: 132, w: 16, h: 6 },
  { angle: -0.78, dist: 138, w: 14, h: 6 },
  { angle: -2.36, dist: 138, w: 14, h: 6 },
  { angle: -0.40, dist: 128, w: 13, h: 5 },
  { angle: -2.74, dist: 128, w: 13, h: 5 },
  { angle:  0.00, dist: 120, w: 12, h: 5 },
  { angle: -3.14, dist: 120, w: 12, h: 5 },
  { angle:  0.28, dist:  98, w: 11, h: 5 },
  { angle:  2.86, dist:  98, w: 11, h: 5 },
  // lower
  { angle:  0.62, dist:  88, w: 10, h: 4 },
  { angle:  2.52, dist:  88, w: 10, h: 4 },
  { angle:  1.05, dist:  78, w:  9, h: 4 },
  { angle:  2.09, dist:  78, w:  9, h: 4 },
] as const;

const WAVES       = 3;
const WAVE_OFFSET = 200; // ms between waves
const BURST_DELAY = 200; // wait for circle peak before firing
const BURST_EASING = Easing.out(Easing.cubic);

const DIST_MIN = Math.min(...PARTICLES.map(p => p.dist));
const DIST_MAX = Math.max(...PARTICLES.map(p => p.dist));

interface ParticleProps {
  angle: number;
  dist: number;
  w: number;
  h: number;
  originX: number;
  originY: number;
  color: string;
  triggerCount: number;
  wave: number;
}

function Particle({ angle, dist, w, h, originX, originY, color, triggerCount, wave }: ParticleProps) {
  const tx      = useSharedValue(0);
  const ty      = useSharedValue(0);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (triggerCount === 0) return;

    const waveAngle    = angle + (wave === 0 ? 0 : (Math.random() - 0.5) * 0.35);
    const sizeScale    = 1 - wave * 0.18;
    const opacityScale = 1 - wave * 0.28;

    const particleDist = dist * sizeScale * (0.90 + Math.random() * 0.2);
    const particleW    = w * sizeScale * (0.75 + Math.random() * 0.5);
    const particleH    = h * sizeScale * (0.80 + Math.random() * 0.4);

    const depthT     = (dist - DIST_MIN) / (DIST_MAX - DIST_MIN);
    const maxOpacity = Math.min(1, Math.max(0.15,
      (0.30 + depthT * 0.70 + (Math.random() - 0.5) * 0.20) * opacityScale,
    ));

    const delay    = BURST_DELAY + wave * WAVE_OFFSET + Math.random() * 70;
    const duration = 580 + Math.random() * 200;

    tx.value = 0;
    ty.value = 0;
    opacity.value = 0;

    tx.value = withDelay(delay, withTiming(Math.cos(waveAngle) * particleDist, { duration, easing: BURST_EASING }));
    ty.value = withDelay(delay, withTiming(Math.sin(waveAngle) * particleDist, { duration, easing: BURST_EASING }));
    opacity.value = withDelay(
      delay,
      withSequence(
        withTiming(maxOpacity,  { duration: 60 }),
        withTiming(maxOpacity,  { duration: duration * 0.32 }),
        withTiming(0,           { duration: duration * 0.60, easing: Easing.in(Easing.quad) }),
      ),
    );

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [triggerCount]);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [
      { translateX: tx.value },
      { translateY: ty.value },
      { rotate: `${angle}rad` },
    ],
  }));

  return (
    <Animated.View
      style={[{
        position: 'absolute',
        left: originX - w / 2,
        top:  originY - h / 2,
        width: w,
        height: h,
        borderRadius: h / 2,
        backgroundColor: color,
      }, style]}
    />
  );
}

export interface CelebrationBurstHandle {
  trigger: () => void;
}

interface CelebrationBurstProps {
  color?: string;
}

/**
 * Overlay this on top of your reward screen and call `ref.trigger()` to fire.
 * Parent must have `position: 'relative'` or fill its container.
 *
 * @example
 * const burstRef = useRef<CelebrationBurstHandle>(null);
 * burstRef.current?.trigger();
 *
 * <View style={{ flex: 1 }}>
 *   <RewardContent />
 *   <CelebrationBurst ref={burstRef} color="#FFD700" />
 * </View>
 */
export const CelebrationBurst = forwardRef<CelebrationBurstHandle, CelebrationBurstProps>(
  ({ color = '#FFD700' }, ref) => {
    const [count,  setCount]  = useState(0);
    const [origin, setOrigin] = useState<{ x: number; y: number } | null>(null);

    useImperativeHandle(ref, () => ({
      trigger: () => setCount(c => c + 1),
    }));

    return (
      <View
        style={StyleSheet.absoluteFillObject}
        pointerEvents="none"
        onLayout={e => {
          const { width, height } = e.nativeEvent.layout;
          setOrigin({ x: width / 2, y: height / 2 });
        }}
      >
        {origin != null && PARTICLES.map((p, i) =>
          Array.from({ length: WAVES }, (_, wave) => (
            <Particle
              key={`${i}-${wave}`}
              {...p}
              wave={wave}
              originX={origin.x}
              originY={origin.y}
              color={color}
              triggerCount={count}
            />
          ))
        )}
      </View>
    );
  },
);
