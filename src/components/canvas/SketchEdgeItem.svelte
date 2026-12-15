<svelte:options namespace="svg" />

<script lang="ts">
  import { getColorTheme } from '../../data/catalog';
  import type { ThemeMode } from '../../stores/theme';
  import type { InfraEdge } from '../../types/diagram';
  import { computeEdgeGeometry, type Point, type RectBox } from '../../utils/geometry';
  import { generateEdgeSketchPaths } from '../../utils/roughSvg';

  interface Props {
    edge: InfraEdge;
    themeMode?: ThemeMode;
    sourceBox: RectBox;
    targetBox: RectBox;
    isSelected: boolean;
    showReconnectHandles: boolean;
    onSelect: (e: PointerEvent, edge: InfraEdge) => void;
    onDoubleClick: (e: MouseEvent, edge: InfraEdge, midpoint: Point) => void;
    onContextMenu: (e: MouseEvent, kind: 'edge', id: string) => void;
    onReconnectStart: (e: PointerEvent, edge: InfraEdge, end: 'source' | 'target') => void;
  }

  let {
    edge,
    themeMode = 'light',
    sourceBox,
    targetBox,
    isSelected,
    showReconnectHandles,
    onSelect,
    onDoubleClick,
    onContextMenu,
    onReconnectStart,
  }: Props = $props();

  const isDark = $derived(themeMode === 'dark');
  const theme = $derived(getColorTheme(edge.colorTheme, themeMode));
  const selectionStroke = $derived(isDark ? '#818cf8' : '#4f46e5');
  const strokeColor = $derived(isSelected ? selectionStroke : theme.stroke);
  const geom = $derived(
    computeEdgeGeometry(
      {
        sourceAnchor: edge.sourceAnchor,
        targetAnchor: edge.targetAnchor,
        routing: edge.routing,
        curveType: edge.curveType,
      },
      sourceBox,
      targetBox
    )
  );
  const paths = $derived(
    generateEdgeSketchPaths(
      geom,
      strokeColor,
      edge.seed,
      edge.lineStyle === 'dashed',
      edge.arrowHead
    )
  );
  const labelWidth = $derived(
    edge.label.trim() ? Math.max(46, edge.label.trim().length * 7.8 + 16) : 0
  );
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<g
  onpointerdown={(e) => onSelect(e, edge)}
  ondblclick={(e) => onDoubleClick(e, edge, geom.midpoint)}
  oncontextmenu={(e) => onContextMenu(e, 'edge', edge.id)}
  class="cursor-pointer group edge-item"
>
  <path d={geom.svgPath} fill="none" stroke="transparent" stroke-width={18} />

  {#if isSelected}
    <path
      d={geom.svgPath}
      fill="none"
      stroke="rgba(79, 70, 229, 0.22)"
      stroke-width={7}
      stroke-linecap="round"
    />
  {/if}

  {#each paths as p, i (i)}
    <path
      d={p.d}
      fill="none"
      stroke={p.stroke}
      stroke-width={isSelected ? p.strokeWidth + 0.4 : p.strokeWidth}
      stroke-dasharray={p.strokeLineDash?.join(' ')}
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  {/each}

  {#if edge.animated}
    <path
      d={geom.svgPath}
      fill="none"
      stroke={strokeColor}
      stroke-width={3.4}
      stroke-linecap="round"
      stroke-dasharray="0.1 15"
      class="edge-flow pointer-events-none"
    />
  {/if}

  {#if edge.label.trim()}
    <g transform={`translate(${geom.midpoint.x}, ${geom.midpoint.y})`}>
      <rect
        x={-labelWidth / 2}
        y={-11}
        width={labelWidth}
        height={22}
        rx={5}
        fill={isDark ? '#1e2636' : '#ffffff'}
        fill-opacity={0.96}
        stroke={isSelected ? selectionStroke : isDark ? '#64748b' : '#e2e8f0'}
        stroke-width={isSelected ? 1.25 : 1}
      />
      <text
        x={0}
        y={1}
        text-anchor="middle"
        dominant-baseline="middle"
        fill={isSelected ? (isDark ? '#e0e7ff' : '#312e81') : isDark ? '#ffffff' : '#1e293b'}
        font-size={12.5}
        style="font-family: var(--font-sketch);"
        class="select-none"
      >
        {edge.label}
      </text>
    </g>
  {/if}

  {#if showReconnectHandles}
    <circle
      cx={geom.start.x}
      cy={geom.start.y}
      r={6}
      fill={isDark ? '#1e2636' : '#ffffff'}
      stroke={selectionStroke}
      stroke-width={2}
      class="cursor-grab"
      onpointerdown={(e) => onReconnectStart(e, edge, 'source')}
    />
    <circle
      cx={geom.end.x}
      cy={geom.end.y}
      r={6}
      fill={isDark ? '#1e2636' : '#ffffff'}
      stroke={selectionStroke}
      stroke-width={2}
      class="cursor-grab"
      onpointerdown={(e) => onReconnectStart(e, edge, 'target')}
    />
  {/if}
</g>
