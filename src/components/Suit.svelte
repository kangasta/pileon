<script lang="ts">
  interface IProps {
    suit?: string | null;
    flip?: boolean;
  }

  let { suit = null, flip = false }: IProps = $props();

  const getPath = (suit: string | null) => {
    switch (suit) {
      case "hearts":
        return "M 8 18.5 C 6.5 15.5 0.5 11.5 0.5 6.4 C 0.5 3.4 2.6 1.5 4.7 1.5 C 6.3 1.5 7.4 2.5 8 4.2 C 8.6 2.5 9.7 1.5 11.3 1.5 C 13.4 1.5 15.5 3.4 15.5 6.4 C 15.5 11.5 9.5 15.5 8 18.5 Z";
      case "spades":
        return "M 8 1 C 9 3.8 15.6 7.6 15.6 12 C 15.6 14.4 13.9 16 12 16 C 10.5 16 9.3 15.2 8.7 14 C 8.9 16.4 9.9 18.2 11.5 19 L 4.5 19 C 6.1 18.2 7.1 16.4 7.3 14 C 6.7 15.2 5.5 16 4 16 C 2.1 16 0.4 14.4 0.4 12 C 0.4 7.6 7 3.8 8 1 Z";
      case "diamonds":
        return "M 8 0.8 C 9.8 4 12.4 7.3 15.2 10 C 12.4 12.7 9.8 16 8 19.2 C 6.2 16 3.6 12.7 0.8 10 C 3.6 7.3 6.2 4 8 0.8 Z";
      case "clubs":
        // Three lobes, center, and stem
        return "M 4.1 5 A 3.9 3.9 0 1 1 11.9 5 A 3.9 3.9 0 1 1 4.1 5 Z M 0.3 11.6 A 3.9 3.9 0 1 1 8.1 11.6 A 3.9 3.9 0 1 1 0.3 11.6 Z M 7.9 11.6 A 3.9 3.9 0 1 1 15.7 11.6 A 3.9 3.9 0 1 1 7.9 11.6 Z M 6.1 9.6 A 1.9 1.9 0 1 1 9.9 9.6 A 1.9 1.9 0 1 1 6.1 9.6 Z M 7.3 10 L 8.7 10 C 8.8 15 9.9 18.2 11.5 19 L 4.5 19 C 6.1 18.2 7.2 15 7.3 10 Z";
      default:
        return null;
    }
  };

  const path = $derived(getPath(suit));
</script>

{#if path}
  <svg class={{ flip }} viewBox="0 0 16 20">
    <path d={path} fill="CurrentColor" />
  </svg>
{/if}

<style lang="sass">
  svg
    height: 1em
    // Avoid cropping edges when the icon is not aligned to full pixels
    overflow: visible

    &.flip
      transform: scaleY(-1)
</style>
