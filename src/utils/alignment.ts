export interface RectBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface AlignmentGuide {
  orientation: 'vertical' | 'horizontal';
  pos: number;
  start: number;
  end: number;
  kind: 'edge' | 'center';
}

export interface SmartSnapResult {
  dxAdjust: number;
  dyAdjust: number;
  matchedX: boolean;
  matchedY: boolean;
  guides: AlignmentGuide[];
}

interface AxisTarget {
  pos: number;
  kind: 'edge' | 'center';
  spanStart: number;
  spanEnd: number;
}

function getVerticalTargets(box: RectBounds): AxisTarget[] {
  const top = box.y;
  const bottom = box.y + box.height;
  return [
    { pos: box.x, kind: 'edge', spanStart: top, spanEnd: bottom },
    { pos: box.x + box.width / 2, kind: 'center', spanStart: top, spanEnd: bottom },
    { pos: box.x + box.width, kind: 'edge', spanStart: top, spanEnd: bottom },
  ];
}

function getHorizontalTargets(box: RectBounds): AxisTarget[] {
  const left = box.x;
  const right = box.x + box.width;
  return [
    { pos: box.y, kind: 'edge', spanStart: left, spanEnd: right },
    { pos: box.y + box.height / 2, kind: 'center', spanStart: left, spanEnd: right },
    { pos: box.y + box.height, kind: 'edge', spanStart: left, spanEnd: right },
  ];
}

function findBestAxisMatch(
  movingTargets: AxisTarget[],
  candidateBoxes: RectBounds[],
  getTargets: (box: RectBounds) => AxisTarget[],
  thresholdWorld: number
): { adjust: number; matched: boolean } {
  let bestDiff = Infinity;
  let bestAdjust = 0;

  for (const cand of candidateBoxes) {
    const candTargets = getTargets(cand);
    for (const m of movingTargets) {
      for (const c of candTargets) {
        const dist = Math.abs(c.pos - m.pos);
        if (dist <= thresholdWorld && dist < bestDiff) {
          bestDiff = dist;
          bestAdjust = c.pos - m.pos;
        }
      }
    }
  }

  return {
    adjust: bestAdjust,
    matched: Number.isFinite(bestDiff),
  };
}

function collectAxisGuides(
  orientation: 'vertical' | 'horizontal',
  snappedTargets: AxisTarget[],
  candidateBoxes: RectBounds[],
  getTargets: (box: RectBounds) => AxisTarget[]
): AlignmentGuide[] {
  const merged = new Map<string, AlignmentGuide>();
  const eps = 0.5;

  for (const m of snappedTargets) {
    for (const cand of candidateBoxes) {
      for (const c of getTargets(cand)) {
        if (Math.abs(c.pos - m.pos) <= eps) {
          const pos = Math.round(c.pos * 100) / 100;
          const kind: 'edge' | 'center' = m.kind === 'center' && c.kind === 'center' ? 'center' : 'edge';
          const key = `${orientation}:${pos}`;
          const start = Math.min(m.spanStart, c.spanStart);
          const end = Math.max(m.spanEnd, c.spanEnd);
          const existing = merged.get(key);
          if (existing) {
            existing.start = Math.min(existing.start, start);
            existing.end = Math.max(existing.end, end);
            if (kind === 'center') existing.kind = 'center';
          } else {
            merged.set(key, { orientation, pos, start, end, kind });
          }
        }
      }
    }
  }

  return [...merged.values()];
}

/**
 * Computes edge/center smart snapping adjustments and visual alignment guides
 * for a moving bounding box against stationary candidate boxes.
 */
export function computeSmartSnap(
  movingBox: RectBounds,
  candidates: RectBounds[],
  thresholdWorld: number
): SmartSnapResult {
  if (candidates.length === 0 || thresholdWorld <= 0) {
    return { dxAdjust: 0, dyAdjust: 0, matchedX: false, matchedY: false, guides: [] };
  }

  const xMatch = findBestAxisMatch(
    getVerticalTargets(movingBox),
    candidates,
    getVerticalTargets,
    thresholdWorld
  );
  const yMatch = findBestAxisMatch(
    getHorizontalTargets(movingBox),
    candidates,
    getHorizontalTargets,
    thresholdWorld
  );

  if (!xMatch.matched && !yMatch.matched) {
    return { dxAdjust: 0, dyAdjust: 0, matchedX: false, matchedY: false, guides: [] };
  }

  const snappedBox: RectBounds = {
    x: movingBox.x + xMatch.adjust,
    y: movingBox.y + yMatch.adjust,
    width: movingBox.width,
    height: movingBox.height,
  };

  const guides: AlignmentGuide[] = [];
  if (xMatch.matched) {
    guides.push(
      ...collectAxisGuides('vertical', getVerticalTargets(snappedBox), candidates, getVerticalTargets)
    );
  }
  if (yMatch.matched) {
    guides.push(
      ...collectAxisGuides(
        'horizontal',
        getHorizontalTargets(snappedBox),
        candidates,
        getHorizontalTargets
      )
    );
  }

  return {
    dxAdjust: xMatch.adjust,
    dyAdjust: yMatch.adjust,
    matchedX: xMatch.matched,
    matchedY: yMatch.matched,
    guides,
  };
}
