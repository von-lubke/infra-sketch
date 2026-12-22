<svelte:options namespace="svg" />

<script lang="ts">
  import Lock from '@lucide/svelte/icons/lock';
  import { COLOR_THEMES, ICON_PATHS, getColorTheme } from '../../data/catalog';
  import type { ThemeMode } from '../../stores/theme';
  import type { AnchorSide, EndpointKind, InfraNode } from '../../types/diagram';
  import { getAnchorPoint, type RectBox } from '../../utils/geometry';
  import { generateNodeSketchPaths, getStackBadgeLayout } from '../../utils/roughSvg';
  import { ANCHOR_SIDES, type ResizeCorner } from './canvasTypes';

  interface Props {
    node: InfraNode;
    themeMode?: ThemeMode;
    isSelected: boolean;
    showResizeHandles: boolean;
    isConnectOrigin: boolean;
    showPorts: boolean;
    onPointerDown: (e: PointerEvent, node: InfraNode) => void;
    onDoubleClick: (e: MouseEvent, node: InfraNode) => void;
    onContextMenu: (e: MouseEvent, kind: 'node', id: string) => void;
    onResizeStart: (e: PointerEvent, node: InfraNode, corner: ResizeCorner) => void;
    onPortPointerDown: (
      e: PointerEvent,
      id: string,
      kind: EndpointKind,
      box: RectBox,
      side: AnchorSide
    ) => void;
    onExpandStack?: (kind: 'node', id: string) => void;
    onHoverChange: (key: string | null) => void;
  }

  let {
    node,
    themeMode = 'light',
    isSelected,
    showResizeHandles,
    isConnectOrigin,
    showPorts,
    onPointerDown,
    onDoubleClick,
    onContextMenu,
    onResizeStart,
    onPortPointerDown,
    onExpandStack,
    onHoverChange,
  }: Props = $props();

  const clipId = $props.id();
  const iconBoxSize = 36;
  const iconBoxX = 12;
  const textX = iconBoxX + iconBoxSize + 10;

  const isDark = $derived(themeMode === 'dark');
  const lightTheme = $derived(COLOR_THEMES[node.colorTheme] ?? COLOR_THEMES.slate);
  const theme = $derived(getColorTheme(node.colorTheme, themeMode));
  const selectionStroke = $derived(isDark ? '#818cf8' : '#4f46e5');
  const connectStroke = $derived(isDark ? '#38bdf8' : '#0284c7');
  const handleFill = $derived(isDark ? '#1e2636' : '#ffffff');
  const iconPaths = $derived(ICON_PATHS[node.iconKey] ?? ICON_PATHS.server);
  const paths = $derived(
    generateNodeSketchPaths(
      node.width,
      node.height,
      theme.fill,
      theme.stroke,
      node.seed,
      node.stackCount
    )
  );
  const badge = $derived(getStackBadgeLayout(node.width, node.stackCount));
  const iconBoxY = $derived((node.height - iconBoxSize) / 2);
  const corners = $derived<Array<{ corner: ResizeCorner; cx: number; cy: number; cursor: string }>>([
    { corner: 'nw', cx: 0, cy: 0, cursor: 'nwse-resize' },
    { corner: 'ne', cx: node.width, cy: 0, cursor: 'nesw-resize' },
    { corner: 'se', cx: node.width, cy: node.height, cursor: 'nwse-resize' },
    { corner: 'sw', cx: 0, cy: node.height, cursor: 'nesw-resize' },
  ]);
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<g
  transform={`translate(${node.x}, ${node.y})`}
  onmouseenter={() => onHoverChange(`node:${node.id}`)}
  onmouseleave={() => onHoverChange(null)}
>
  <g
    onpointerdown={(e) => onPointerDown(e, node)}
    ondblclick={(e) => onDoubleClick(e, node)}
    oncontextmenu={(e) => onContextMenu(e, 'node', node.id)}
    class={node.locked ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'}
  >
    <rect
      x={0}
      y={0}
      width={node.width}
      height={node.height}
      rx={12}
      fill="transparent"
      pointer-events="all"
    />

    {#each paths as p, i (i)}
      <path
        d={p.d}
        fill={p.fill === 'none' ? 'none' : p.fill}
        stroke={p.stroke === 'none' ? 'none' : p.stroke}
        stroke-width={p.strokeWidth}
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    {/each}

    <rect x={iconBoxX} y={iconBoxY} width={iconBoxSize} height={iconBoxSize} rx={8} fill={theme.iconBg} />
    <g
      transform={`translate(${iconBoxX + 7}, ${iconBoxY + 7}) scale(${22 / 24})`}
      fill="none"
      stroke={theme.iconColor}
      stroke-width={1.9}
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      {#each iconPaths as d, i (i)}
        <path {d} />
      {/each}
    </g>

    <clipPath id={clipId}>
      <rect x={textX} y={6} width={Math.max(20, node.width - textX - 10)} height={node.height - 12} />
    </clipPath>

    <g clip-path={`url(#${clipId})`}>
      <text
        x={textX}
        y={node.sublabel ? node.height / 2 - 7 : node.height / 2 + 1}
        dominant-baseline="middle"
        fill={isDark ? '#ffffff' : '#0f172a'}
        font-size={13}
        font-weight={600}
        style="font-family: var(--font-sketch);"
        class="select-none"
      >
        {node.label}
      </text>
      {#if node.sublabel}
        <text
          x={textX}
          y={node.height / 2 + 13}
          dominant-baseline="middle"
          fill={isDark ? '#e2e8f0' : '#64748b'}
          font-size={10.5}
          style="font-family: var(--font-mono);"
          class="select-none"
        >
          {node.sublabel}
        </text>
      {/if}
    </g>
  </g>

  {#if badge}
    {#if onExpandStack && !node.locked}
      <!-- svelte-ignore a11y_click_events_have_key_events -->
      <g
        role="button"
        tabindex={-1}
        aria-label={`Bentangkan ${node.stackCount} replika ${node.label}`}
        transform={`translate(${badge.x}, ${badge.y})`}
        class="cursor-pointer transition-opacity hover:opacity-90"
        onpointerdown={(e) => e.stopPropagation()}
        ondblclick={(e) => e.stopPropagation()}
        onclick={(e) => {
          e.stopPropagation();
          onExpandStack('node', node.id);
        }}
      >
        <title>{`Klik untuk bentangkan ${node.stackCount} replika`}</title>
        <rect
          x={0}
          y={0}
          width={badge.width}
          height={badge.height}
          rx={10}
          fill={lightTheme.stroke}
          stroke={handleFill}
          stroke-width={1.5}
        />
        <text
          x={badge.width / 2}
          y={badge.height / 2 + 0.5}
          text-anchor="middle"
          dominant-baseline="middle"
          fill="#ffffff"
          font-size={11}
          font-weight={700}
          style="font-family: var(--font-mono);"
          class="select-none"
        >
          {badge.label}
        </text>
      </g>
    {:else}
      <g transform={`translate(${badge.x}, ${badge.y})`} class="pointer-events-none">
        <rect
          x={0}
          y={0}
          width={badge.width}
          height={badge.height}
          rx={10}
          fill={lightTheme.stroke}
          stroke={handleFill}
          stroke-width={1.5}
        />
        <text
          x={badge.width / 2}
          y={badge.height / 2 + 0.5}
          text-anchor="middle"
          dominant-baseline="middle"
          fill="#ffffff"
          font-size={11}
          font-weight={700}
          style="font-family: var(--font-mono);"
          class="select-none"
        >
          {badge.label}
        </text>
      </g>
    {/if}
  {/if}

  {#if node.locked}
    <g transform={`translate(${node.width - 18}, 6)`} class="pointer-events-none opacity-60">
      <Lock size={11} color={theme.stroke} />
    </g>
  {/if}

  {#if isSelected || isConnectOrigin}
    <rect
      x={-4}
      y={-4}
      width={node.width + 8}
      height={node.height + 8}
      rx={14}
      fill="none"
      stroke={isConnectOrigin ? connectStroke : selectionStroke}
      stroke-width={1.75}
      stroke-dasharray="5 3"
      class="pointer-events-none"
    />
  {/if}

  {#if showResizeHandles}
    {#each corners as c (c.corner)}
      <rect
        x={c.cx - 4.5}
        y={c.cy - 4.5}
        width={9}
        height={9}
        rx={2}
        fill={handleFill}
        stroke={selectionStroke}
        stroke-width={1.8}
        style={`cursor: ${c.cursor};`}
        onpointerdown={(e) => onResizeStart(e, node, c.corner)}
      />
    {/each}
  {/if}

  {#if showPorts}
    {#each ANCHOR_SIDES as side (side)}
      {const pt = $derived(getAnchorPoint({ x: 0, y: 0, width: node.width, height: node.height }, side))}
      <g transform={`translate(${pt.x}, ${pt.y})`}>
        <circle
          r={10}
          fill="transparent"
          class="cursor-crosshair"
          onpointerdown={(e) => onPortPointerDown(e, node.id, 'node', node, side)}
        />
        <circle
          r={4.5}
          fill={handleFill}
          stroke={selectionStroke}
          stroke-width={2}
          class="pointer-events-none"
        />
      </g>
    {/each}
  {/if}
</g>
