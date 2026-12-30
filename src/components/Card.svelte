<script lang="ts">
  import { Card } from "two-to-seven-triple-draw";

  import { getCardAppearance } from "../utils/card";

  import CenterPattern from "./CenterPattern.svelte";
  import FacePattern from "./FacePattern.svelte";
  import ScreenReaderOnly from "./ScreenReaderOnly.svelte";
  import Suit from "./Suit.svelte";

  interface IProps {
    card?: Card | null;
    empty?: boolean;
    shadow?: boolean;
    stack?: "left";
  }

  let { card = null, empty = false, shadow = false, stack }: IProps = $props();

  const cardAppearance = getCardAppearance();
  const bridge = $derived($cardAppearance.size === "bridge");
  const poker = $derived($cardAppearance.size === "poker");
  const small = $derived($cardAppearance.size === "small");
  const fourColor = $derived($cardAppearance.fourColor);
  const design = $derived($cardAppearance.design);

  const labels = ["top", "bottom"];

  const hidden = $derived(card === null && !shadow);
  const visible = $derived(!(empty || hidden || shadow));

  const rank = $derived(
    (visible &&
      card?.toString(Card.StringType.ShortValue).replace("T", "10")) ||
      "",
  );
  const suit = $derived(
    (visible && card?.toString(Card.StringType.LongSuit)) || "",
  );
  const face = $derived(visible && (card?.num ?? 0) % 13 > 9);
  const text = $derived(
    (visible && card?.toString(Card.StringType.Long)) || "",
  );
</script>

<div
  class={[
    "card",
    suit,
    stack && `stack-${stack}`,
    { bridge, poker, small, fourColor, empty, hidden, shadow, visible },
  ]}
>
  {#if visible}
    <ScreenReaderOnly>{text}</ScreenReaderOnly>
  {/if}
  {#each labels as label (label)}
    <div aria-hidden="true" class="{label} label">
      <div class="rank">{rank}</div>
      <div class="suit"><Suit {suit} /></div>
    </div>
  {/each}
  <div class={["center", { face }]}>
    {#if face}
      {#if design === "rank"}
        <FacePattern {rank} {small} />
      {/if}
    {:else if !small}
      <CenterPattern {suit} {rank} />
    {/if}
  </div>
</div>

<style lang="sass">
  $borderWidth: 0.2em

  .card
    border-radius: 0.25em
    box-sizing: border-box
    display: block
    font-family: sans-serif
    position: relative
    user-select: none

    width: 5em
    height: 7em

    &.stack-left
      box-shadow: -3px 0 2.5px rgba(47, 79, 79, 0.666)

    &.bridge
      width: 4.5em

    &.small
      width: 3em
      height: 5em

    &.visible
      border-width: 0
      background-color: var(--background-card)

    &.hidden:not(.visible)
      border: $borderWidth white solid
      background: repeating-linear-gradient(60deg, transparent, transparent 0.35em, white 0.05em, white 0.4em), repeating-linear-gradient(-60deg, orangered, orangered 0.35em, white 0.05em, white 0.4em)

    &.empty:not(.visible)
      border: var(--text-primary) $borderWidth solid
      background: transparent

    &.shadow:not(.visible)
      background: var(--text-primary)

    &.spades
      color: var(--text-black)

    &.clubs
      color: var(--text-black)

      &.fourColor
        color: var(--text-green)

    &.hearts
      color: var(--text-red)

    &.diamonds
      color: var(--text-red)

      &.fourColor
        color: var(--text-blue)

  .label
    visibility: hidden

  .visible .label
    align-items: center
    display: flex
    flex-direction: column
    padding: 0.2em 0.1em
    position: absolute
    row-gap: 0.1em
    visibility: visible
    width: 1em

    &.bottom
      bottom: 0
      right: 0
      transform: rotate(180deg)

    &.top
      left: 0
      top: 0

    .rank
      font-family: "Big Shoulders", sans-serif
      line-height: 1.15

    .suit
      font-size: 0.8em

  // Use small suits, similarly to real playing cards
  .visible.bridge .label, .visible.poker .label
    padding: 0.2em 0

    .suit
      font-size: 0.65em

  // Poker size cards have more space for the labels than bridge size cards
  .visible.poker .label
    font-size: 1.1em

    .suit
      font-size: 0.7em

  .center
    box-sizing: border-box
    height: 5em
    left: 50%
    position: absolute
    top: 50%
    transform: translate(-50%,-50%)
    // Center the labels between the card edge and the center area. When changing
    // the widths, check that stackOffsetEm still hides the center area in stacks.
    width: 2.8em

    .card.bridge &
      width: 2.5em

    .card.small &
      height: 3.7em
      width: 0.6em

    &.face
      background: var(--background-highlight)

    &.face, .visible.poker &
      border: max(1px, 0.05em) solid currentColor

    // Leave space between the border and the suits in poker size cards
    .visible.poker &
      --center-suit-size: 0.85em
      padding: 0.25em
</style>
