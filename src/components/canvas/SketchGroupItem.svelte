<svelte:options namespace="svg" />

<script lang="ts">
  import Lock from '@lucide/svelte/icons/lock';
  import { COLOR_THEMES, GROUP_STYLE_MAP, ICON_PATHS, getColorTheme } from '../../data/catalog';
  import type { ThemeMode } from '../../stores/theme';
  import type { AnchorSide, EndpointKind, InfraGroup } from '../../types/diagram';
  import { getAnchorPoint, type RectBox } from '../../utils/geometry';
  import {
    generateGroupSketchPaths,
    getGroupHeaderLayout,
    getStackBadgeLayout,
    GROUP_HEADER_LAYOUT,
  } from '../../utils/roughSvg';
  import { ANCHOR_SIDES, type ResizeCorner } from './canvasTypes';

  interface Props {
    group: InfraGroup;
    themeMode?: ThemeMode;
    effectiveWidth?: number;
    effectiveHeight?: number;
    summaryText?: string;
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
    onExpandStack?: (kind: 'group', id: string) => void;
    onCollapseReplicaPool?: (groupId: string) => void;
    replicaPoolCount?: number;
    onHoverChange: (key: string | null) => void;
  }

  let {
    group,
    themeMode = 'light',
    effectiveWidth,
    effectiveHeight,
    summaryText,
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
    onCollapseReplicaPool,
    replicaPoolCount = 0,
    onHoverChange,
  }: Props = $props();

  const headerClipId = $props.id();
  const displayW = $derived(effectiveWidth ?? group.width);
  const displayH = $derived(effectiveHeight ?? group.height);
  const effectiveBox = $derived<RectBox>({
    id: group.id,
    x: group.x,
    y: group.y,
    width: displayW,
    height: displayH,
  });
  const isDark = $derived(themeMode === 'dark');
  const lightTheme = $derived(COLOR_THEMES[group.colorTheme] ?? COLOR_THEMES.indigo);
  const theme = $derived(getColorTheme(group.colorTheme, themeMode));
  const surfaceBg = $derived(isDark ? '#1e2636' : '#ffffff');
  const pillBg = $derived(isDark ? '#283347' : '#ffffff');
  const mutedText = $derived(isDark ? '#e2e8f0' : '#64748b');
  const selectionStroke = $derived(isDark ? '#818cf8' : '#4f46e5');
  const connectStroke = $derived(isDark ? '#38bdf8' : '#0284c7');
  const styleMeta = $derived(GROUP_STYLE_MAP[group.kind] ?? GROUP_STYLE_MAP.vpc);
  const headerIconPaths = $derived(ICON_PATHS[styleMeta.iconKey] ?? ICON_PATHS.server);
  const paths = $derived(
    generateGroupSketchPaths(
      displayW,
      displayH,
      theme.groupFill,
      theme.groupStroke,
      group.seed,
      styleMeta.dashed,
      group.stackCount,
      styleMeta.strokeDash
    )
  );
  const layoutTag = $derived(
    !group.collapsed && group.layout && group.layout !== 'free'
      ? group.layout === 'vstack'
        ? 'V'
        : group.layout === 'hstack'
          ? 'H'
          : 'Grid'
      : ''
  );
  const reserveRight = $derived(layoutTag ? 30 : 0);
  const header = $derived(
    getGroupHeaderLayout(displayW, group.label, group.meta, group.stackCount, reserveRight)
  );
  const badge = $derived(group.replicaPool ? null : getStackBadgeLayout(displayW, group.stackCount));
  const poolBadge = $derived.by(() => {
    if (!group.replicaPool || replicaPoolCount <= 0) return null;
    const label = `↙ ×${replicaPoolCount}`;
    const width = Math.max(44, label.length * 7.2 + 14);
    return {
      label,
      width,
      height: 20,
      x: Math.max(8, displayW - width - 10),
      y: -10,
    };
  });
  const headerActionY = $derived(badge || poolBadge ? 14 : 10);
  const corners = $derived<Array<{ corner: ResizeCorner; cx: number; cy: number; cursor: string }>>([
    { corner: 'nw', cx: 0, cy: 0, cursor: 'nwse-resize' },
    { corner: 'ne', cx: displayW, cy: 0, cursor: 'nesw-resize' },
    { corner: 'se', cx: displayW, cy: displayH, cursor: 'nwse-resize' },
    { corner: 'sw', cx: 0, cy: displayH, cursor: 'nesw-resize' },
  ]);
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<g
  class="group-item"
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
      width={displayW}
      height={displayH}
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

    <rect
      x={header.x}
      y={header.y}
      width={header.width}
      height={header.height}
      rx={7}
      fill={surfaceBg}
      fill-opacity={isDark ? 0.94 : 0.92}
      stroke={theme.groupStroke}
      stroke-opacity={isDark ? 0.78 : 0.35}
      stroke-width={1}
    />
    <g
      transform={`translate(${header.x + GROUP_HEADER_LAYOUT.paddingX}, ${header.y + (header.height - header.iconSize) / 2}) scale(${header.iconSize / 24})`}
      fill="none"
      stroke={theme.stroke}
      stroke-width={2}
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      {#each headerIconPaths as d, i (i)}
        <path {d} />
      {/each}
    </g>

    <clipPath id={headerClipId}>
      <rect x={header.textX} y={header.y} width={header.clipWidth} height={header.height} />
    </clipPath>

    <g clip-path={`url(#${headerClipId})`}>
      <text
        x={header.textX}
        y={header.y + header.height / 2 + 0.5}
        dominant-baseline="middle"
        fill={theme.stroke}
        font-size={13}
        font-weight={600}
        style="font-family: var(--font-sketch);"
        class="select-none pointer-events-auto"
      >
        {group.label}
        {#if group.meta}
          <tspan
            dx={6}
            fill={mutedText}
            font-size={10.5}
            font-weight={400}
            style="font-family: var(--font-mono);"
          >
            · {group.meta}
          </tspan>
        {/if}
      </text>
    </g>

    {#if group.collapsed && summaryText}
      <text
        x={14}
        y={Math.min(displayH - 14, 48)}
        dominant-baseline="middle"
        fill={mutedText}
        font-size={10.5}
        style="font-family: var(--font-mono);"
        class="select-none pointer-events-none"
      >
        {summaryText}
      </text>
    {/if}

    {#if layoutTag}
      {const tagW = $derived(layoutTag.length > 1 ? 30 : 18)}
      {const tagX = $derived(displayW - tagW - 10)}
      <g transform={`translate(${tagX}, ${headerActionY})`} class="pointer-events-none">
        <rect
          x={0}
          y={0}
          width={tagW}
          height={18}
          rx={5}
          fill={pillBg}
          fill-opacity={0.92}
          stroke={theme.groupStroke}
          stroke-opacity={isDark ? 0.55 : 0.35}
          stroke-width={1}
        />
        <text
          x={tagW / 2}
          y={9.5}
          text-anchor="middle"
          dominant-baseline="middle"
          fill={theme.stroke}
          font-size={9.5}
          font-weight={600}
          style="font-family: var(--font-mono);"
          class="select-none"
        >
          {layoutTag}
        </text>
      </g>
    {/if}
  </g>

  {#if badge}
    {#if onExpandStack && !group.locked}
      <!-- svelte-ignore a11y_click_events_have_key_events -->
      <g
        role="button"
        tabindex={-1}
        aria-label={`Bentangkan ${group.stackCount} replika ${group.label}`}
        transform={`translate(${badge.x}, ${badge.y})`}
        class="cursor-pointer transition-opacity hover:opacity-90"
        onpointerdown={(e) => e.stopPropagation()}
        ondblclick={(e) => e.stopPropagation()}
        onclick={(e) => {
          e.stopPropagation();
          onExpandStack('group', group.id);
        }}
      >
        <title>{`Klik untuk bentangkan ${group.stackCount} replika`}</title>
        <rect
          x={0}
          y={0}
          width={badge.width}
          height={badge.height}
          rx={10}
          fill={lightTheme.stroke}
          stroke={surfaceBg}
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
          stroke={surfaceBg}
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

  {#if poolBadge && onCollapseReplicaPool && !group.locked}
    <!-- svelte-ignore a11y_click_events_have_key_events -->
    <g
      role="button"
      tabindex={-1}
      aria-label={`Tumpuk kembali ${group.label} menjadi ×${replicaPoolCount}`}
      transform={`translate(${poolBadge.x}, ${poolBadge.y})`}
      class="cursor-pointer transition-opacity hover:opacity-90"
      onpointerdown={(e) => e.stopPropagation()}
      ondblclick={(e) => e.stopPropagation()}
      onclick={(e) => {
        e.stopPropagation();
        onCollapseReplicaPool(group.id);
      }}
    >
      <title>{`Klik untuk tumpuk kembali menjadi ×${replicaPoolCount}`}</title>
      <rect
        x={0}
        y={0}
        width={poolBadge.width}
        height={poolBadge.height}
        rx={10}
        fill={lightTheme.stroke}
        stroke={surfaceBg}
        stroke-width={1.5}
      />
      <text
        x={poolBadge.width / 2}
        y={poolBadge.height / 2 + 0.5}
        text-anchor="middle"
        dominant-baseline="middle"
        fill="#ffffff"
        font-size={10.5}
        font-weight={700}
        style="font-family: var(--font-mono);"
        class="select-none"
      >
        {poolBadge.label}
      </text>
    </g>
  {/if}

  {#if group.locked}
    <g
      transform={`translate(${displayW - (layoutTag ? 48 : 22)}, ${headerActionY + 2})`}
      class="pointer-events-none opacity-60"
    >
      <Lock size={13} color={theme.stroke} />
    </g>
  {/if}

  {#if isSelected || isConnectOrigin}
    <rect
      x={-4}
      y={-4}
      width={displayW + 8}
      height={displayH + 8}
      rx={16}
      fill="none"
      stroke={isConnectOrigin ? connectStroke : selectionStroke}
      stroke-width={1.5}
      stroke-dasharray="5 4"
      class="pointer-events-none"
    />
  {/if}

  {#if showResizeHandles && !group.collapsed}
    {#each corners as c (c.corner)}
      <rect
        x={c.cx - 5}
        y={c.cy - 5}
        width={10}
        height={10}
        rx={2.5}
        fill={surfaceBg}
        stroke={selectionStroke}
        stroke-width={2}
        style={`cursor: ${c.cursor};`}
        onpointerdown={(e) => onResizeStart(e, group, c.corner)}
      />
    {/each}
  {/if}

  {#if showPorts}
    {#each ANCHOR_SIDES as side (side)}
      {const pt = $derived(getAnchorPoint({ x: 0, y: 0, width: displayW, height: displayH }, side))}
      <g transform={`translate(${pt.x}, ${pt.y})`}>
        <circle
          r={10}
          fill="transparent"
          class="cursor-crosshair"
          onpointerdown={(e) => onPortPointerDown(e, group.id, 'group', effectiveBox, side)}
        />
        <circle
          r={4.5}
          fill={surfaceBg}
          stroke={selectionStroke}
          stroke-width={2}
          class="pointer-events-none"
        />
      </g>
    {/each}
  {/if}
</g>
