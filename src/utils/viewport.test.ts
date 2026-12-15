import { describe, expect, it } from 'vitest';
import {
  classifyWheelZoom,
  clampZoom,
  interpolateLogZoom,
  interpolateViewport,
  isDiscreteMouseWheelZoom,
  MAX_ZOOM,
  MIN_ZOOM,
  normalizeWheelDeltas,
  stepDiscreteZoom,
  stepViewportLerp,
  viewportEquals,
  zoomViewportAt,
} from './viewport';

describe('viewport zoom utilities', () => {
  it('clamps zoom cleanly without truncating micro trackpad pinch steps', () => {
    expect(clampZoom(0.05)).toBe(MIN_ZOOM);
    expect(clampZoom(8)).toBe(MAX_ZOOM);
    expect(clampZoom(Number.NaN)).toBe(1);
    expect(clampZoom(1.0004)).toBeCloseTo(1.0004, 6);
  });

  it('keeps the world coordinate beneath the screen zoom anchor invariant', () => {
    const start = { panX: 40, panY: -20, zoom: 1.0 };
    const anchorX = 320;
    const anchorY = 180;
    const worldBeforeX = (anchorX - start.panX) / start.zoom;
    const worldBeforeY = (anchorY - start.panY) / start.zoom;

    const next = zoomViewportAt(start, anchorX, anchorY, 1.65);
    const worldAfterX = (anchorX - next.panX) / next.zoom;
    const worldAfterY = (anchorY - next.panY) / next.zoom;

    expect(worldAfterX).toBeCloseTo(worldBeforeX, 6);
    expect(worldAfterY).toBeCloseTo(worldBeforeY, 6);
  });

  it('preserves inverse symmetry and sub-pixel responsiveness for trackpad pinch deltas', () => {
    const zoomIn = classifyWheelZoom({ deltaX: 0, deltaY: -2.5, deltaMode: 0 }, false);
    const zoomOut = classifyWheelZoom({ deltaX: 0, deltaY: 2.5, deltaMode: 0 }, false);

    expect(zoomIn).not.toBeNull();
    expect(zoomOut).not.toBeNull();
    expect(zoomIn!.isTrackpad).toBe(true);
    expect(zoomOut!.isTrackpad).toBe(true);
    expect(zoomIn!.factor).toBeGreaterThan(1.02);
    expect(zoomIn!.factor * zoomOut!.factor).toBeCloseTo(1, 8);

    // Very small gentle pinch deltas must still scale smoothly without dropping to 1.0
    const subtle = classifyWheelZoom({ deltaX: 0, deltaY: -0.35, deltaMode: 0 }, true);
    expect(subtle!.factor).toBeGreaterThan(1.003);
    expect(classifyWheelZoom({ deltaX: 5, deltaY: 0, deltaMode: 0 }, false)).toBeNull();
  });

  it('distinguishes discrete mouse wheel clicks from continuous trackpad pinch streams', () => {
    expect(isDiscreteMouseWheelZoom({ deltaMode: 0, deltaX: 0, deltaY: -100 }, false)).toBe(true);
    expect(isDiscreteMouseWheelZoom({ deltaMode: 1, deltaX: 0, deltaY: 3 }, false)).toBe(true);
    expect(isDiscreteMouseWheelZoom({ deltaMode: 0, deltaX: 0, deltaY: -120 }, true)).toBe(true);
    expect(isDiscreteMouseWheelZoom({ deltaMode: 0, deltaX: 0, deltaY: -50 }, true)).toBe(false);
    expect(isDiscreteMouseWheelZoom({ deltaMode: 0, deltaX: 0, deltaY: -4 }, false)).toBe(false);

    const mouseWheel = classifyWheelZoom({ deltaX: 0, deltaY: -100, deltaMode: 0 }, false);
    expect(mouseWheel!.isTrackpad).toBe(false);
    expect(mouseWheel!.factor).toBeCloseTo(Math.exp(0.14), 6);

    const fastPinch = classifyWheelZoom({ deltaX: 0, deltaY: -50, deltaMode: 0 }, true);
    expect(fastPinch!.isTrackpad).toBe(true);
    expect(fastPinch!.factor).toBeGreaterThan(1.3);
  });

  it('normalizes wheel deltas across deltaMode and Shift+Wheel horizontal scroll', () => {
    expect(normalizeWheelDeltas({ deltaX: 4, deltaY: -8, deltaMode: 0, shiftKey: false })).toEqual({
      dx: 4,
      dy: -8,
    });
    expect(normalizeWheelDeltas({ deltaX: 0, deltaY: 3, deltaMode: 1, shiftKey: false })).toEqual({
      dx: 0,
      dy: 60,
    });
    expect(normalizeWheelDeltas({ deltaX: 0, deltaY: 50, deltaMode: 0, shiftKey: true })).toEqual({
      dx: 50,
      dy: 0,
    });
  });

  it('steps discrete zoom multiplicatively and snaps cleanly near 100%', () => {
    expect(stepDiscreteZoom(1, 1.2, true)).toBeCloseTo(1.2, 6);
    expect(stepDiscreteZoom(1.2, 1 / 1.2, true)).toBe(1);
    expect(stepDiscreteZoom(0.84, 1.2, true)).toBe(1);
  });

  it('interpolates logarithmically while keeping zoom anchor locked and settling to target', () => {
    const start = { panX: 100, panY: 50, zoom: 1.0 };
    const anchorX = 400;
    const anchorY = 250;
    const target = zoomViewportAt(start, anchorX, anchorY, 2.0);
    const worldX = (anchorX - start.panX) / start.zoom;
    const worldY = (anchorY - start.panY) / start.zoom;

    expect(interpolateLogZoom(1, 2, 0.5)).toBeCloseTo(Math.SQRT2, 6);

    let current = start;
    for (let i = 0; i < 40; i++) {
      const step = stepViewportLerp(current, target, 0.35);
      current = step.next;
      expect((anchorX - current.panX) / current.zoom).toBeCloseTo(worldX, 5);
      expect((anchorY - current.panY) / current.zoom).toBeCloseTo(worldY, 5);
      if (step.settled) break;
    }
    expect(viewportEquals(current, target)).toBe(true);

    let fitCur = { panX: 0, panY: 0, zoom: 0.6 };
    const fitTarget = { panX: 180, panY: 120, zoom: 1.1 };
    for (let i = 0; i < 40; i++) {
      fitCur = interpolateViewport(fitCur, fitTarget, 0.35, 450, 300);
      if (viewportEquals(fitCur, fitTarget)) break;
    }
    expect(viewportEquals(fitCur, fitTarget)).toBe(true);
  });
});
