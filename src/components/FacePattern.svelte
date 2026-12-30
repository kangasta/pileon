<script lang="ts">
  interface IProps {
    rank: string;
    small?: boolean;
  }

  let { rank, small = false }: IProps = $props();

  // Distances from the top to the center of the line as percentages of the
  // height. The patterns look the same from both ends of the card.
  const patterns: { [k: string]: number[] } = {
    J: [50],
    Q: [47.5, 52.5],
    K: [45, 50, 55],
  };

  // Small cards do not have space for the letters. Fill the space with multiple
  // sets of lines instead.
  const smallPatterns: { [k: string]: number[] } = {
    J: [50],
    Q: [24, 30, 70, 76],
    K: [14, 20, 26, 44, 50, 56, 74, 80, 86],
  };
  const pattern = $derived((small ? smallPatterns : patterns)[rank] ?? []);

  const halves = ["top", "bottom"];
</script>

<svg>
  {#each pattern as y (y)}
    <line x1="-10%" y1="{y}%" x2="110%" y2="{y}%" />
  {/each}
</svg>
{#if !small}
  {#each halves as half (half)}
    <div aria-hidden="true" class={["letter", half]}>{rank}</div>
  {/each}
{/if}

<style lang="sass">
  // Extend the pattern below the border (at least 1px) to avoid gaps between the
  // lines and the border.
  svg
    height: calc(100% + 2px)
    left: -1px
    overflow: hidden
    position: absolute
    top: -1px
    width: calc(100% + 2px)

  // Rotate the lines around their centers, instead of defining the end points, to
  // have the same angle in all card sizes.
  line
    stroke: currentColor
    stroke-width: max(1px, 0.05em)
    transform: rotate(-15deg)
    transform-box: fill-box
    transform-origin: center

  .letter
    align-items: center
    display: flex
    font-family: "Big Shoulders", sans-serif
    font-size: 1.8em
    height: 45%
    justify-content: center
    left: 0
    line-height: 1
    position: absolute
    right: 0

    &.top
      top: 0

    &.bottom
      bottom: 0
      transform: rotate(180deg)
</style>
