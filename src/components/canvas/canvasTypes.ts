import type {
  AnchorSide,
  DiagramDocument,
  EndpointKind,
  Selection,
} from '../../types/diagram';
import { snapValue } from '../../utils/geometry';

export const ANCHOR_SIDES: AnchorSide[] = ['top', 'right', 'bottom', 'left'];
export type ResizeCorner = 'nw' | 'ne' | 'se' | 'sw';

export interface OriginItemSnapshot {
  kind: 'node' | 'group' | 'text';
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface DragState {
  kind: 'pan' | 'marquee' | 'move' | 'resize' | 'connect' | 'reconnect-edge';
  pointerId: number;
  captureTarget: Element;
  startClientX: number;
  startClientY: number;
  startWorldX: number;
  startWorldY: number;
  originPanX?: number;
  originPanY?: number;
  // Move + Ctrl/Alt-drag duplicate
  duplicateOnDrag?: boolean;
  hasCloned?: boolean;
  pendingSelection?: Selection;
  collapseSelectionOnClick?: { kind: 'node' | 'group' | 'text'; id: string };
  moveOrigins?: OriginItemSnapshot[];
  // Resize
  resizeKind?: 'node' | 'group' | 'text';
  targetId?: string;
  originX?: number;
  originY?: number;
  originW?: number;
  originH?: number;
  resizeCorner?: ResizeCorner;
  // Connect / Reconnect
  sourceId?: string;
  sourceKind?: EndpointKind;
  sourceAnchor?: AnchorSide;
  reconnectEdgeId?: string;
  reconnectEnd?: 'source' | 'target';
  fixedEndpoint?: { id: string; kind: EndpointKind; anchor: AnchorSide };
  beforeSnapshot?: DiagramDocument;
  hasMoved?: boolean;
}

export interface DraftEdgeState {
  sourceId: string;
  sourceKind: EndpointKind;
  sourceAnchor: AnchorSide;
  currentWorld: { x: number; y: number };
  hoverTargetId?: string;
  hoverTargetKind?: EndpointKind;
  hoverTargetAnchor?: AnchorSide;
}

export interface InlineEditState {
  kind: 'node' | 'group' | 'edge' | 'text';
  id: string;
  value: string;
  worldX: number;
  worldY: number;
  width: number;
  height?: number;
  multiline?: boolean;
}

export function isTypingInInput(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}

export function shouldIgnoreSpacePan(target: EventTarget | null): boolean {
  if (isTypingInInput(target)) return true;
  if (!(target instanceof Element)) return false;
  const tag = target.tagName;
  if (tag === 'BUTTON' || tag === 'A' || tag === 'SUMMARY') return true;
  return Boolean(
    target.closest(
      'button, a, summary, [role="button"], [role="tab"], [role="checkbox"], [role="radio"], [role="menuitem"], [aria-modal="true"]'
    )
  );
}

export function computeResizedBox(
  corner: ResizeCorner,
  originX: number,
  originY: number,
  originW: number,
  originH: number,
  dx: number,
  dy: number,
  minW: number,
  minH: number,
  snapToGrid: boolean
): { x: number; y: number; width: number; height: number } {
  let nx = originX;
  let ny = originY;
  let nw = originW;
  let nh = originH;

  if (corner === 'se') {
    nw = Math.max(minW, snapValue(nw + dx, snapToGrid));
    nh = Math.max(minH, snapValue(nh + dy, snapToGrid));
  } else if (corner === 'ne') {
    nw = Math.max(minW, snapValue(nw + dx, snapToGrid));
    const nextY = snapValue(ny + dy, snapToGrid);
    const clampedY = Math.min(nextY, ny + nh - minH);
    nh = ny + nh - clampedY;
    ny = clampedY;
  } else if (corner === 'sw') {
    const nextX = snapValue(nx + dx, snapToGrid);
    const clampedX = Math.min(nextX, nx + nw - minW);
    nw = nx + nw - clampedX;
    nx = clampedX;
    nh = Math.max(minH, snapValue(nh + dy, snapToGrid));
  } else {
    const nextX = snapValue(nx + dx, snapToGrid);
    const clampedX = Math.min(nextX, nx + nw - minW);
    nw = nx + nw - clampedX;
    nx = clampedX;

    const nextY = snapValue(ny + dy, snapToGrid);
    const clampedY = Math.min(nextY, ny + nh - minH);
    nh = ny + nh - clampedY;
    ny = clampedY;
  }

  return { x: nx, y: ny, width: nw, height: nh };
}
