<svelte:options namespace="svg" />

<script lang="ts">
  import Lock from '@lucide/svelte/icons/lock';
  import { COLOR_THEMES } from '../../data/catalog';
  import type { AnchorSide, EndpointKind, InfraGroup } from '../../types/diagram';
  import { getAnchorPoint, type RectBox } from '../../utils/geometry';
  import { generateGroupSketchPaths } from '../../utils/roughSvg';
  import { ANCHOR_SIDES, type ResizeCorner } from './canvasTypes';

  interface Props {
    group: InfraGroup;
    isSelected: boolean;
    showResizeHandles: boolean;
    isConnectOrigin: boolean;
    showPorts: boolean;
    onPointerDown: (e: PointerEvent, group: InfraGroup) => void;
    onDoubleClick: (e: MouseEvent, group: InfraGroup) => void;
    onContextMenu: (e: MouseEvent, kind: 'group', id: string) => void;
    onResizeStart: (e: PointerEvent, group: InfraGroup, corner: ResizeCorner) => void;
    onPortPointerDown: (
      e: PointerEvent,
      id: string,
      kind: EndpointKind,
      box: RectBox,
      side: AnchorSide
    ) => void;
    onHoverChange: (key: string | null) => void;
  }

  let {
    group,
    isSelected,
    showResizeHandles,
    isConnectOrigin,
    showPorts,
    onPointerDown,
    onDoubleClick,
    onContextMenu,
    onResizeStart,
    onPortPointerDown,
    onHoverChange,
  }: Props = $props();

  const theme = $derived(COLOR_THEMES[group.colorTheme] ?? COLOR_THEMES.indigo);
  const isDashed = $derived(group.kind !== 'cluster');
  const paths = $derived(
    generateGroupSketchPaths(
      group.width,
      group.height,
      theme.groupFill,
      theme.groupStroke,
      group.seed,
      isDashed
    )
  );
  const corners = $derived<Array<{ corner: ResizeCorner; cx: number; cy: number; cursor: string }>>([
    { corner: 'nw', cx: 0, cy: 0, cursor: 'nwse-resize' },
    { corner: 'ne', cx: group.width, cy: 0, cursor: 'nesw-resize' },
    { corner: 'se', cx: group.width, cy: group.height, cursor: 'nwse-resize' },
    { corner: 'sw', cx: 0, cy: group.height, cursor: 'nesw-resize' },
  ]);
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<g
  transform={`translate(${group.x}, ${group.y})`}
  onmouseenter={() => onHoverChange(`group:${group.id}`)}
  onmouseleave={() => onHoverChange(null)}
>
  <g
    onpointerdown={(e) => onPointerDown(e, group)}
    ondblclick={(e) => onDoubleClick(e, group)}
    oncontextmenu={(e) => onContextMenu(e, 'group', group.id)}
    class={group.locked ? 'cursor-default' : 'cursor-move'}
  >
    <rect
      x={0}
      y={0}
      width={group.width}
      height={group.height}
      rx={14}
      fill="transparent"
      pointer-events="all"
    />

    {#each paths as p, i (i)}
      <path
        d={p.d}
        fill={p.fill === 'none' ? 'none' : p.fill}
        stroke={p.stroke === 'none' ? 'none' : p.stroke}
        stroke-width={p.strokeWidth}
        stroke-dasharray={p.strokeLineDash?.join(' ')}
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    {/each}

    <text
      x={12}
      y={-8}
      fill={theme.stroke}
      font-size={14}
      font-weight={600}
      style="font-family: var(--font-sketch);"
      class="select-none pointer-events-auto"
    >
      {group.label}
      {#if group.meta}
        <tspan
          dx={8}
          fill="#64748b"
          font-size={11}
          font-weight={400}
          style="font-family: var(--font-mono);"
        >
          · {group.meta}
        </tspan>
      {/if}
    </text>
  </g>

  {#if group.locked}
    <g transform={`translate(${group.width - 22}, 8)`} class="pointer-events-none opacity-60">
      <Lock size={13} color={theme.stroke} />
    </g>
  {/if}

  {#if isSelected || isConnectOrigin}
    <rect
      x={-4}
      y={-4}
      width={group.width + 8}
      height={group.height + 8}
      rx={16}
      fill="none"
      stroke={isConnectOrigin ? '#0284c7' : '#4f46e5'}
      stroke-width={1.5}
      stroke-dasharray="5 4"
      class="pointer-events-none"
    />
  {/if}

  {#if showResizeHandles}
    {#each corners as c (c.corner)}
      <rect
        x={c.cx - 5}
        y={c.cy - 5}
        width={10}
        height={10}
        rx={2.5}
        fill="#ffffff"
        stroke="#4f46e5"
        stroke-width={2}
        style={`cursor: ${c.cursor};`}
        onpointerdown={(e) => onResizeStart(e, group, c.corner)}
      />
    {/each}
  {/if}

  {#if showPorts}
    {#each ANCHOR_SIDES as side (side)}
      {@const pt = getAnchorPoint({ x: 0, y: 0, width: group.width, height: group.height }, side)}
      <g transform={`translate(${pt.x}, ${pt.y})`}>
        <circle
          r={10}
          fill="transparent"
          class="cursor-crosshair"
          onpointerdown={(e) => onPortPointerDown(e, group.id, 'group', group, side)}
        />
        <circle
          r={4.5}
          fill="#ffffff"
          stroke="#4f46e5"
          stroke-width={2}
          class="pointer-events-none"
        />
      </g>
    {/each}
  {/if}
</g>
