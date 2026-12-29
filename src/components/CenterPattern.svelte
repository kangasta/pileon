<script lang="ts">
  import Suit from "./Suit.svelte";

  interface IProps {
    suit: string;
    rank: string;
  }

  let { suit, rank }: IProps = $props();

  // Positions of the suit icons as percentages from left and top
  type Position = [x: number, y: number];

  const column = (x: number, ...ys: number[]) =>
    ys.map((y): Position => [x, y]);
  const sides = (...ys: number[]) => [
    ...column(0, ...ys),
    ...column(100, ...ys),
  ];
  const middle = (...ys: number[]) => column(50, ...ys);

  const third = 100 / 3;

  const patterns: { [k: string]: Position[] } = {
    A: middle(50),
    2: middle(0, 100),
    3: middle(0, 50, 100),
    4: sides(0, 100),
    5: [...sides(0, 100), ...middle(50)],
    6: sides(0, 50, 100),
    7: [...sides(0, 50, 100), ...middle(25)],
    8: [...sides(0, 50, 100), ...middle(25, 75)],
    9: [...sides(0, third, 2 * third, 100), ...middle(50)],
    10: [
      ...sides(0, third, 2 * third, 100),
      ...middle(third / 2, 100 - third / 2),
    ],
  };
  const pattern = $derived(patterns[rank] ?? []);
</script>

<div class={["center-pattern", { ace: rank === "A" }]}>
  {#each pattern as [x, y] (`${x}-${y}`)}
    <span style="left: {x}%; top: {y}%"><Suit {suit} flip={y > 50} /></span>
  {/each}
</div>

<style lang="sass">
  // The suit icons are centered to their positions. Thus, leave space for half
  // of an icon (0.8em x 1em) on each side.
  .center-pattern
    font-size: var(--center-suit-size, 1em)
    height: calc(100% - 1em)
    margin: 0.5em 0.4em
    position: relative

  span
    display: flex
    position: absolute
    transform: translate(-50%, -50%)

    .ace &
      font-size: 1.75em
</style>
