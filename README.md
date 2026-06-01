# Celebratory Animation

A canvas-based burst animation prototype for a reward-unlock moment in a mobile sportsbook app.

**[Live Preview →](https://petersteven-code.github.io/celebratory-animation)**

![Animation preview](https://petersteven-code.github.io/celebratory-animation)

## What it does

- Yellow pill-shaped particles burst outward from a central icon circle
- Three offset waves fire 200ms apart, each echo slightly smaller and dimmer
- Particles have per-particle depth opacity — outer/farther particles read as foreground, inner ones as background
- Icon circle plays a damped spring bounce on trigger
- After the main burst settles, an idle loop fires every 2.4s with a few faint particles and a subtle circle pulse

## Implementation

Self-contained HTML/Canvas file — no dependencies. Drop `index.html` in a browser to run.

The animation is designed to be ported to **React Native Reanimated** for production use. Key values to carry over:

| Parameter | Value |
|---|---|
| Waves | 3 |
| Wave offset | 200ms |
| Burst delay (after circle peak) | 200ms |
| Particle duration | 580–780ms |
| Easing | `easeOutCubic` |
| Idle interval | 2400ms |
| Idle particle count | 5 |

## Reanimated component

A `CelebrationBurst` component is provided in the session that built this prototype. It accepts a `color` prop (default `#FFD700`) and exposes a `trigger()` method via ref:

```tsx
const burstRef = useRef<CelebrationBurstHandle>(null);

// Fire it:
burstRef.current?.trigger();

// In render:
<View style={{ flex: 1 }}>
  <YourRewardContent />
  <CelebrationBurst ref={burstRef} color="#FFD700" />
</View>
```
