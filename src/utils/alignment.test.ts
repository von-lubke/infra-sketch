import { describe, expect, it } from 'vitest';
import { computeSmartSnap } from './alignment';

describe('alignment smart snap', () => {
  it('snaps vertical edge and horizontal center simultaneously within threshold', () => {
    const moving = { x: 103, y: 204, width: 180, height: 76 };
    const candidates = [
      { x: 100, y: 80, width: 180, height: 76 },
      { x: 400, y: 200, width: 160, height: 76 },
    ];

    const res = computeSmartSnap(moving, candidates, 6);
    expect(res.matchedX).toBe(true);
    expect(res.matchedY).toBe(true);
    expect(res.dxAdjust).toBe(-3);
    expect(res.dyAdjust).toBe(-4);
    expect(res.guides.some((g) => g.orientation === 'vertical' && g.pos === 100)).toBe(true);
    expect(res.guides.some((g) => g.orientation === 'horizontal' && g.pos === 200)).toBe(true);
  });

  it('snaps center-to-center across differently sized boxes', () => {
    const moving = { x: 112, y: 300, width: 100, height: 60 }; // centerX = 162
    const candidates = [{ x: 100, y: 80, width: 120, height: 80 }]; // centerX = 160

    const res = computeSmartSnap(moving, candidates, 6);
    expect(res.matchedX).toBe(true);
    expect(res.dxAdjust).toBe(-2);
    expect(res.matchedY).toBe(false);
    expect(res.guides).toEqual([
      { orientation: 'vertical', pos: 160, start: 80, end: 360, kind: 'center' },
    ]);
  });

  it('returns no match when outside zoom-adjusted threshold or no candidates', () => {
    const moving = { x: 120, y: 120, width: 180, height: 76 };
    const candidates = [{ x: 100, y: 260, width: 180, height: 76 }];

    expect(computeSmartSnap(moving, candidates, 6).matchedX).toBe(false);
    expect(computeSmartSnap(moving, [], 6).guides).toEqual([]);
  });
});
