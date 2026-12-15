import type { Viewport } from '../types/diagram';

export const MIN_ZOOM = 0.25;
export const MAX_ZOOM = 3.0;
export const PINCH_ZOOM_SENSITIVITY = 0.01;
export const MOUSE_WHEEL_ZOOM_STEP = 0.14;
export const BUTTON_ZOOM_FACTOR = 1.2;
export const ZOOM_ANIM_TAU_SEC = 0.042;
export const CONTINUOUS_PINCH_WINDOW_MS = 140;

export function clampZoom(zoom: number): number {
  if (!Number.isFinite(zoom)) return 1;
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom));
}

export function viewportEquals(a: Viewport, b: Viewport, eps = 1e-6): boolean {
  return (
    Math.abs(a.zoom - b.zoom) < eps &&
    Math.abs(a.panX - b.panX) < eps &&
    Math.abs(a.panY - b.panY) < eps
  );
}

/**
 * Scales viewport zoom while keeping the world coordinate under screen point (anchorX, anchorY) pinned.
 */
export function zoomViewportAt(
  viewport: Viewport,
  anchorX: number,
  anchorY: number,
  nextZoom: number
): Viewport {
  const clampedZoom = clampZoom(nextZoom);
  if (clampedZoom === viewport.zoom) return viewport;
  const ratio = clampedZoom / viewport.zoom;
  return {
    zoom: clampedZoom,
    panX: anchorX - (anchorX - viewport.panX) * ratio,
    panY: anchorY - (anchorY - viewport.panY) * ratio,
  };
}

/**
 * Applies a multiplicative step for discrete zoom actions (+/- buttons and Ctrl+=/- shortcuts),
 * snapping cleanly to 1.0 when stepping within 3.5% of 100%.
 */
export function stepDiscreteZoom(
  currentZoom: number,
  factor: number,
  snapNearOne = true
): number {
  let next = clampZoom(currentZoom * factor);
  if (snapNearOne && Math.abs(next - 1) < 0.035 && currentZoom !== 1) {
    next = 1;
  }
  return next;
}

/**
 * Normalizes WheelEvent deltas across pixel/line/page modes and supports Shift+Wheel horizontal panning.
 */
export function normalizeWheelDeltas(
  e: Pick<WheelEvent, 'deltaX' | 'deltaY' | 'deltaMode' | 'shiftKey'>,
  pageWidth = 900,
  pageHeight = 600
): { dx: number; dy: number } {
  let dx = e.deltaX;
  let dy = e.deltaY;
  if (e.deltaMode === 1) {
    dx *= 20;
    dy *= 20;
  } else if (e.deltaMode === 2) {
    dx *= pageWidth;
    dy *= pageHeight;
  }
  if (e.shiftKey && dx === 0 && dy !== 0) {
    dx = dy;
    dy = 0;
  }
  return { dx, dy };
}

/**
 * Distinguishes discrete mouse-wheel notches (typically +/-100 or +/-120 px, or line mode)
 * from continuous laptop trackpad pinch gestures (small pixel deltas firing at 60-120Hz).
 */
export function isDiscreteMouseWheelZoom(
  e: Pick<WheelEvent, 'deltaMode' | 'deltaX' | 'deltaY'>,
  inContinuousPinch: boolean
): boolean {
  if (e.deltaMode !== 0) return true;
  if (e.deltaX !== 0 || !Number.isInteger(e.deltaY)) return false;
  const absY = Math.abs(e.deltaY);
  if (absY >= 90) return true;
  return !inContinuousPinch && absY >= 48;
}

/**
 * Classifies a Ctrl/Meta+Wheel zoom event into either continuous trackpad pinch
 * or discrete mouse-wheel step, returning an exact multiplicative zoom factor.
 */
export function classifyWheelZoom(
  e: Pick<WheelEvent, 'deltaX' | 'deltaY' | 'deltaMode'>,
  inContinuousPinch: boolean
): { factor: number; isTrackpad: boolean } | null {
  if (e.deltaY === 0) return null;

  if (isDiscreteMouseWheelZoom(e, inContinuousPinch)) {
    let steps: number;
    if (e.deltaMode === 1) {
      steps = -e.deltaY / 3;
    } else if (e.deltaMode === 2) {
      steps = -Math.sign(e.deltaY);
    } else {
      steps = -e.deltaY / 100;
    }
    const clampedSteps = Math.max(-2, Math.min(2, steps));
    return {
      factor: Math.exp(clampedSteps * MOUSE_WHEEL_ZOOM_STEP),
      isTrackpad: false,
    };
  }

  const exponent = Math.max(-0.4, Math.min(0.4, -e.deltaY * PINCH_ZOOM_SENSITIVITY));
  return {
    factor: Math.exp(exponent),
    isTrackpad: true,
  };
}

/**
 * Interpolates zoom in logarithmic space so perceptual zoom speed stays uniform across zoom levels.
 */
export function interpolateLogZoom(currentZoom: number, targetZoom: number, alpha: number): number {
  const safeCur = clampZoom(currentZoom);
  const safeTarget = clampZoom(targetZoom);
  if (Math.abs(safeCur - safeTarget) < 0.0005) return safeTarget;
  const logCur = Math.log(safeCur);
  const logTarget = Math.log(safeTarget);
  const next = Math.exp(logCur + (logTarget - logCur) * alpha);
  if (Math.abs(next - safeTarget) < 0.0005) return safeTarget;
  return clampZoom(next);
}

/**
 * Interpolates between two viewports along an anchor-preserving curve when zoomed around a fixed point,
 * or smoothly in screen/world space when panning.
 */
export function stepViewportLerp(
  current: Viewport,
  target: Viewport,
  alpha: number
): { next: Viewport; settled: boolean } {
  const nextZoom = interpolateLogZoom(current.zoom, target.zoom, alpha);
  const zoomSettled = nextZoom === target.zoom;
  const zoomDelta = target.zoom - current.zoom;

  let nextPanX: number;
  let nextPanY: number;

  if (Math.abs(zoomDelta) > 1e-6) {
    // Interpolating pan proportionally to zoom progress preserves any fixed screen zoom anchor exactly
    const tZoom = (nextZoom - current.zoom) / zoomDelta;
    nextPanX = current.panX + (target.panX - current.panX) * tZoom;
    nextPanY = current.panY + (target.panY - current.panY) * tZoom;
  } else {
    nextPanX = current.panX + (target.panX - current.panX) * alpha;
    nextPanY = current.panY + (target.panY - current.panY) * alpha;
  }

  const panSettled =
    Math.abs(nextPanX - target.panX) < 0.25 && Math.abs(nextPanY - target.panY) < 0.25;

  if (zoomSettled && panSettled) {
    return { next: target, settled: true };
  }

  return {
    next: {
      zoom: nextZoom,
      panX: zoomSettled && Math.abs(nextPanX - target.panX) < 0.25 ? target.panX : nextPanX,
      panY: zoomSettled && Math.abs(nextPanY - target.panY) < 0.25 ? target.panY : nextPanY,
    },
    settled: false,
  };
}

/**
 * Interpolates full viewport (pan + zoom) smoothly along a straight world-center line (ideal for Fit to View).
 */
export function interpolateViewport(
  current: Viewport,
  target: Viewport,
  alpha: number,
  centerX: number,
  centerY: number
): Viewport {
  const nextZoom = interpolateLogZoom(current.zoom, target.zoom, alpha);
  if (
    nextZoom === target.zoom &&
    Math.abs(current.panX - target.panX) < 0.4 &&
    Math.abs(current.panY - target.panY) < 0.4
  ) {
    return target;
  }

  const curWorldX = (centerX - current.panX) / current.zoom;
  const curWorldY = (centerY - current.panY) / current.zoom;
  const targetWorldX = (centerX - target.panX) / target.zoom;
  const targetWorldY = (centerY - target.panY) / target.zoom;

  const nextWorldX = curWorldX + (targetWorldX - curWorldX) * alpha;
  const nextWorldY = curWorldY + (targetWorldY - curWorldY) * alpha;

  const nextPanX = centerX - nextWorldX * nextZoom;
  const nextPanY = centerY - nextWorldY * nextZoom;

  if (
    nextZoom === target.zoom &&
    Math.abs(nextPanX - target.panX) < 0.4 &&
    Math.abs(nextPanY - target.panY) < 0.4
  ) {
    return target;
  }

  return { zoom: nextZoom, panX: nextPanX, panY: nextPanY };
}

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}
