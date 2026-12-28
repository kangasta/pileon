<script lang="ts">
  import type { Snippet } from "svelte";

  interface IProps {
    children: Snippet;
  }

  let { children }: IProps = $props();
</script>

<span class="screen-reader-only">
  {@render children()}
</span>

<style lang="sass">
  .screen-reader-only
    position: absolute
    height: 1px
    width: 1px
    overflow: hidden
    clip: rect(1px, 1px, 1px, 1px)
</style>
