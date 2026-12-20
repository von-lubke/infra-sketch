import rough from 'roughjs';
import type { Drawable, Options } from 'roughjs/bin/core';
import type { ArrowHeadMode } from '../types/diagram';
import { type EdgeGeometry, getArrowheadPoints } from './geometry';

export interface RoughPathInfo {
  d: string;
  stroke: string;
  strokeWidth: number;
  fill: string;
  strokeLineDash?: number[];
}

const generator = rough.generator();

function drawableToPaths(drawable: Drawable, dash?: number[]): RoughPathInfo[] {
  const infos = generator.toPaths(drawable);
  return infos.map((info) => ({
    d: info.d,
    stroke: info.stroke ?? 'none',
    strokeWidth: info.strokeWidth ?? 1.5,
    fill: info.fill ?? 'none',
    strokeLineDash: dash,
  }));
}

export function buildRoundedRectPath(x: number, y: number, w: number, h: number, r = 10): string {
  const cr = Math.min(r, w / 2, h / 2);
  return [
    `M ${x + cr} ${y}`,
    `L ${x + w - cr} ${y}`,
    `Q ${x + w} ${y} ${x + w} ${y + cr}`,
    `L ${x + w} ${y + h - cr}`,
    `Q ${x + w} ${y + h} ${x + w - cr} ${y + h}`,
    `L ${x + cr} ${y + h}`,
    `Q ${x} ${y + h} ${x} ${y + h - cr}`,
    `L ${x} ${y + cr}`,
    `Q ${x} ${y} ${x + cr} ${y}`,
    'Z',
  ].join(' ');
}

export const GROUP_HEADER_LAYOUT = {
  x: 10,
  y: 8,
  height: 24,
  paddingX: 8,
  iconSize: 13,
  iconGap: 6,
} as const;

export function normalizeStackCount(count?: number): number {
  if (typeof count !== 'number' || !Number.isFinite(count) || count <= 1) return 1;
  return Math.min(99, Math.max(1, Math.round(count)));
}

/**
 * Wraps multi-line sticky-note / free-text strings consistently across Canvas SVG,
 * standalone SVG export, and PNG canvas export using a conservative char-width budget.
 */
export function wrapSketchTextLines(text: string, maxWidth: number, fontSize = 13): string[] {
  const avgCharWidth = fontSize * 0.56;
  const maxChars = Math.max(6, Math.floor(maxWidth / avgCharWidth));
  const result: string[] = [];

  for (const rawLine of text.split('\n')) {
    if (rawLine.length <= maxChars) {
      result.push(rawLine);
      continue;
    }
    const words = rawLine.split(/\s+/);
    let current = '';
    for (const word of words) {
      if (!word) continue;
      if (!current) {
        if (word.length <= maxChars) {
          current = word;
        } else {
          for (let i = 0; i < word.length; i += maxChars) {
            result.push(word.slice(i, i + maxChars));
          }
        }
      } else if (current.length + 1 + word.length <= maxChars) {
        current = `${current} ${word}`;
      } else {
        result.push(current);
        if (word.length <= maxChars) {
          current = word;
        } else {
          for (let i = 0; i < word.length; i += maxChars) {
            const chunk = word.slice(i, i + maxChars);
            if (chunk.length === maxChars || i + maxChars < word.length) result.push(chunk);
            else current = chunk;
          }
          if (word.length % maxChars === 0) current = '';
        }
      }
    }
    if (current) result.push(current);
  }
  return result.length > 0 ? result : [''];
}

/**
 * Returns back-to-front offsets for stacked cards (down-right so top headers stay unobstructed).
 */
export function getStackLayerOffsets(stackCount?: number): Array<{ dx: number; dy: number }> {
  const count = normalizeStackCount(stackCount);
  if (count <= 1) return [];
  if (count === 2) return [{ dx: 5, dy: 5 }];
  return [
    { dx: 10, dy: 10 },
    { dx: 5, dy: 5 },
  ];
}

export function getStackBadgeLayout(
  boxWidth: number,
  stackCount?: number
): { count: number; label: string; x: number; y: number; width: number; height: number } | null {
  const count = normalizeStackCount(stackCount);
  if (count <= 1) return null;
  const label = `×${count}`;
  const width = Math.max(26, label.length * 7.2 + 12);
  const height = 20;
  return {
    count,
    label,
    x: Math.max(6, boxWidth - width - 8),
    y: -10,
    width,
    height,
  };
}

export function getGroupHeaderLayout(
  groupWidth: number,
  label: string,
  meta: string,
  stackCount?: number,
  reserveRightExtra = 0
): {
  x: number;
  y: number;
  width: number;
  height: number;
  iconSize: number;
  textX: number;
  clipWidth: number;
} {
  const x = GROUP_HEADER_LAYOUT.x;
  const y = GROUP_HEADER_LAYOUT.y;
  const height = GROUP_HEADER_LAYOUT.height;
  const badge = getStackBadgeLayout(groupWidth, stackCount);
  const rightReserve = (badge ? badge.width + 18 : 14) + reserveRightExtra;
  const maxWidth = Math.max(80, groupWidth - x - rightReserve);
  const labelEst = Math.max(24, label.length * 8.2);
  const metaEst = meta.trim() ? 16 + meta.trim().length * 6.9 : 0;
  const rawWidth =
    GROUP_HEADER_LAYOUT.paddingX * 2 +
    GROUP_HEADER_LAYOUT.iconSize +
    GROUP_HEADER_LAYOUT.iconGap +
    labelEst +
    metaEst +
    10;
  const width = Math.min(maxWidth, Math.max(76, rawWidth));
  const textX =
    x + GROUP_HEADER_LAYOUT.paddingX + GROUP_HEADER_LAYOUT.iconSize + GROUP_HEADER_LAYOUT.iconGap;
  const clipWidth = Math.max(24, x + width - textX - 6);
  return {
    x,
    y,
    width,
    height,
    iconSize: GROUP_HEADER_LAYOUT.iconSize,
    textX,
    clipWidth,
  };
}

export function buildGroupStackRimPath(
  width: number,
  height: number,
  dx: number,
  dy: number,
  prevDx = 0,
  prevDy = 0,
  r = 14
): string {
  const cr = Math.min(r, width / 2, height / 2);
  const topCornerY = dy + Math.min(cr, dy - prevDy + 6);
  const leftCornerX = dx + Math.min(cr, dx - prevDx + 6);
  return [
    `M ${width + prevDx - 1} ${dy}`,
    `Q ${width + dx} ${dy} ${width + dx} ${topCornerY}`,
    `L ${width + dx} ${height + dy - cr}`,
    `Q ${width + dx} ${height + dy} ${width + dx - cr} ${height + dy}`,
    `L ${leftCornerX} ${height + dy}`,
    `Q ${dx} ${height + dy} ${dx} ${height + prevDy - 1}`,
  ].join(' ');
}

export function generateNodeSketchPaths(
  width: number,
  height: number,
  fill: string,
  stroke: string,
  seed: number,
  stackCount?: number
): RoughPathInfo[] {
  const offsets = getStackLayerOffsets(stackCount);
  const allPaths: RoughPathInfo[] = [];

  offsets.forEach((offset, idx) => {
    const backD = buildRoundedRectPath(offset.dx, offset.dy, width, height, 12);
    const backOptions: Options = {
      seed: seed + (idx + 1) * 101,
      roughness: 1.0,
      bowing: 0.85,
      stroke,
      strokeWidth: 1.5,
      fill,
      fillStyle: 'solid',
      disableMultiStroke: false,
    };
    allPaths.push(...drawableToPaths(generator.path(backD, backOptions)));
  });

  const pathD = buildRoundedRectPath(0, 0, width, height, 12);
  const options: Options = {
    seed,
    roughness: 1.05,
    bowing: 0.9,
    stroke,
    strokeWidth: 1.75,
    fill,
    fillStyle: 'solid',
    disableMultiStroke: false,
  };
  const drawable = generator.path(pathD, options);
  allPaths.push(...drawableToPaths(drawable));
  return allPaths;
}

export function generateGroupSketchPaths(
  width: number,
  height: number,
  fill: string,
  stroke: string,
  seed: number,
  dashed: boolean,
  stackCount?: number,
  strokeDash?: number[]
): RoughPathInfo[] {
  const dash = dashed ? (strokeDash ?? [8, 6]) : undefined;
  const offsets = getStackLayerOffsets(stackCount);
  const allPaths: RoughPathInfo[] = [];

  // Render back rims from outermost to innermost so front container borders remain clean
  offsets.forEach((offset, idx) => {
    const nextCloser = offsets[idx + 1] ?? { dx: 0, dy: 0 };
    const rimD = buildGroupStackRimPath(
      width,
      height,
      offset.dx,
      offset.dy,
      nextCloser.dx,
      nextCloser.dy,
      14
    );
    const rimOptions: Options = {
      seed: seed + (idx + 1) * 131,
      roughness: 1.05,
      bowing: 0.8,
      stroke,
      strokeWidth: 1.45,
      strokeLineDash: dash,
    };
    allPaths.push(...drawableToPaths(generator.path(rimD, rimOptions), dash));
  });

  const pathD = buildRoundedRectPath(0, 0, width, height, 14);
  const options: Options = {
    seed,
    roughness: 1.15,
    bowing: 0.85,
    stroke,
    strokeWidth: 1.65,
    fill,
    fillStyle: 'solid',
    strokeLineDash: dash,
  };
  const drawable = generator.path(pathD, options);
  allPaths.push(...drawableToPaths(drawable, dash));
  return allPaths;
}

export function generateNoteSketchPaths(
  width: number,
  height: number,
  fill: string,
  stroke: string,
  seed: number
): RoughPathInfo[] {
  const pathD = buildRoundedRectPath(0, 0, width, height, 8);
  const options: Options = {
    seed,
    roughness: 0.95,
    bowing: 0.8,
    stroke,
    strokeWidth: 1.45,
    fill,
    fillStyle: 'solid',
  };
  return drawableToPaths(generator.path(pathD, options));
}

export function generateEdgeSketchPaths(
  geom: EdgeGeometry,
  stroke: string,
  seed: number,
  dashed: boolean,
  arrowHead: ArrowHeadMode
): RoughPathInfo[] {
  const dash = dashed ? [7, 5] : undefined;
  const lineOptions: Options = {
    seed,
    roughness: 0.95,
    bowing: 0.9,
    stroke,
    strokeWidth: 1.85,
    strokeLineDash: dash,
  };

  const mainDrawable = generator.path(geom.svgPath, lineOptions);
  const paths = drawableToPaths(mainDrawable, dash);

  const arrowOptions: Options = {
    seed: seed + 17,
    roughness: 0.8,
    bowing: 0.6,
    stroke,
    strokeWidth: 1.85,
  };

  if (arrowHead === 'end' || arrowHead === 'both') {
    const [ep1, ep2] = getArrowheadPoints(geom.end, geom.endAngle, 12, 0.45);
    const endArrowPath = `M ${ep1.x} ${ep1.y} L ${geom.end.x} ${geom.end.y} L ${ep2.x} ${ep2.y}`;
    paths.push(...drawableToPaths(generator.path(endArrowPath, arrowOptions)));
  }

  if (arrowHead === 'both') {
    const [sp1, sp2] = getArrowheadPoints(geom.start, geom.startAngle, 12, 0.45);
    const startArrowPath = `M ${sp1.x} ${sp1.y} L ${geom.start.x} ${geom.start.y} L ${sp2.x} ${sp2.y}`;
    paths.push(...drawableToPaths(generator.path(startArrowPath, { ...arrowOptions, seed: seed + 31 })));
  }

  return paths;
}
