<script lang="ts">
  import { ICON_PATHS } from '../data/catalog';

  interface Props {
    iconKey: string;
    size?: number;
    color?: string;
    class?: string;
  }

  let { iconKey, size = 20, color = 'currentColor', class: className }: Props = $props();
  const paths = $derived(ICON_PATHS[iconKey] ?? ICON_PATHS.server);
</script>

<svg
  width={size}
  height={size}
  viewBox="0 0 24 24"
  fill="none"
  stroke={color}
  stroke-width={1.85}
  stroke-linecap="round"
  stroke-linejoin="round"
  class={className}
  aria-hidden="true"
>
  {#each paths as d, index (index)}
    <path {d} />
  {/each}
</svg>
