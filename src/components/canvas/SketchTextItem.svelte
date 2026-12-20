<svelte:options namespace="svg" />

<script lang="ts">
  import Lock from '@lucide/svelte/icons/lock';
  import { getColorTheme } from '../../data/catalog';
  import type { ThemeMode } from '../../stores/theme';
  import type { InfraText } from '../../types/diagram';
  import { generateNoteSketchPaths, wrapSketchTextLines } from '../../utils/roughSvg';
  import type { ResizeCorner } from './canvasTypes';

  interface Props {
    item: InfraText;
    themeMode?: ThemeMode;
    isSelected: boolean;
    showResizeHandles: boolean;
    onPointerDown: (e: PointerEvent, item: InfraText) => void;
    onDoubleClick: (e: MouseEvent, item: InfraText) => void;
    onContextMenu: (e: MouseEvent, kind: 'text', id: string) => void;
    onResizeStart: (e: PointerEvent, item: InfraText, corner: ResizeCorner) => void;
  }

  let {
    item,
    themeMode = 'light',
    isSelected,
    showResizeHandles,
    onPointerDown,
    onDoubleClick,
    onContextMenu,
    onResizeStart,
  }: Props = $props();

  const clipId = $props.id();
  const isDark = $derived(themeMode === 'dark');
  const theme = $derived(getColorTheme(item.colorTheme, themeMode));
  const selectionStroke = $derived(isDark ? '#818cf8' : '#4f46e5');
  const handleFill = $derived(isDark ? '#1e2636' : '#ffffff');
  const paths = $derived(
    item.variant === 'note'
      ? generateNoteSketchPaths(item.width, item.height, theme.fill, theme.stroke, item.seed)
      : []
  );
  const corners = $derived<Array<{ corner: ResizeCorner; cx: number; cy: number; cursor: string }>>([
    { corner: 'nw', cx: 0, cy: 0, cursor: 'nwse-resize' },
    { corner: 'ne', cx: item.width, cy: 0, cursor: 'nesw-resize' },
    { corner: 'se', cx: item.width, cy: item.height, cursor: 'nwse-resize' },
    { corner: 'sw', cx: 0, cy: item.height, cursor: 'nesw-resize' },
  ]);
  const padX = $derived(item.variant === 'note' ? 12 : 4);
  const padY = $derived(item.variant === 'note' ? 10 : 4);
  const lines = $derived(wrapSketchTextLines(item.text, Math.max(24, item.width - padX * 2)));
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<g transform={`translate(${item.x}, ${item.y})`}>
  <g
    onpointerdown={(e) => onPointerDown(e, item)}
    ondblclick={(e) => onDoubleClick(e, item)}
    oncontextmenu={(e) => onContextMenu(e, 'text', item.id)}
    class={item.locked ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'}
  >
    <rect
      x={0}
      y={0}
      width={item.width}
      height={item.height}
      rx={8}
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

    <clipPath id={clipId}>
      <rect x={4} y={4} width={Math.max(20, item.width - 8)} height={Math.max(20, item.height - 8)} />
    </clipPath>

    <g clip-path={`url(#${clipId})`}>
      {#each lines as line, idx (idx)}
        <text
          x={padX}
          y={padY + 12 + idx * 18}
          fill={item.variant === 'note' ? (isDark ? '#fef3c7' : '#0f172a') : theme.stroke}
          font-size={13}
          style="font-family: var(--font-sketch);"
          class="select-none"
        >
          {line || ' '}
        </text>
      {/each}
    </g>
  </g>

  {#if item.locked}
    <g transform={`translate(${item.width - 16}, 6)`} class="pointer-events-none opacity-60">
      <Lock size={11} color={theme.stroke} />
    </g>
  {/if}

  {#if isSelected}
    <rect
      x={-4}
      y={-4}
      width={item.width + 8}
      height={item.height + 8}
      rx={10}
      fill="none"
      stroke={selectionStroke}
      stroke-width={1.5}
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
        onpointerdown={(e) => onResizeStart(e, item, c.corner)}
      />
    {/each}
  {/if}
</g>
