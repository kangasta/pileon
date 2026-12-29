<script lang="ts">
  import type { Card as ICard } from "two-to-seven-triple-draw";

  import { getCardAppearance } from "../utils/card";
  import { onSpecificKey } from "../utils/events";
  import {
    setStackDataTransfer,
    stackLabel,
    stackOffsetEm,
    stackWidthEm,
  } from "../utils/stack";

  import Card from "./Card.svelte";
  // The component renders the nested cards recursively.
  // eslint-disable-next-line import-x/no-self-import
  import Stack from "./Stack.svelte";

  interface IProps {
    cards?: ICard[];
    capacity?: number;
    closed?: boolean;
    index?: number;
    isDraggableFn?: (cards: ICard[]) => boolean;
    selectedCardsN?: number;
    labelOptions?: { title: string; closed?: false | "rank" };
    /** Internal prop used to detect if component is the top-level component. */
    nested?: boolean;
    /** Triggered with double-click or by pressing enter or space with shift. */
    onAutoMove?: () => void;
    onDrop?: (e: DragEvent) => void;
    onSelect?: () => void;
    /** Label of the key that moves focus to the stack. */
    shortcut?: string;
    showShortcut?: boolean;
  }

  let {
    cards = [],
    capacity = 4,
    closed = false,
    index = 0,
    isDraggableFn = () => false,
    selectedCardsN = 0,
    labelOptions = { title: "Stack" },
    nested = false,
    onAutoMove,
    onDrop,
    onSelect,
    shortcut,
    showShortcut = false,
  }: IProps = $props();

  const cardAppearance = getCardAppearance();
  const size = $derived($cardAppearance.size);

  const style = $derived(`width: ${stackWidthEm(capacity, size)}em`);
  const draggable = $derived(!closed && isDraggableFn(cards));
  const selected = $derived(
    selectedCardsN > 0 && selectedCardsN === cards.length,
  );
  const hidden = $derived(closed && cards.length === 1);

  const keyShortcuts = $derived(
    [shortcut, onAutoMove && "Shift+Enter Shift+Space"]
      .filter(Boolean)
      .join(" ") || undefined,
  );

  let stackEl: HTMLElement;
  export const focus = () => stackEl.focus();

  const onDragStart = (e: DragEvent) => {
    e.stopPropagation();
    setStackDataTransfer(e, index, cards);
  };

  const onDragOver = (e: DragEvent) => {
    e.preventDefault();
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const action = e.shiftKey ? onAutoMove : onSelect;
    onSpecificKey(["Enter", "Space"], action, { preventDefault: true })(e);
  };

  const label = $derived(
    nested
      ? undefined
      : stackLabel(
          labelOptions.title,
          cards,
          selectedCardsN,
          closed,
          labelOptions.closed,
        ),
  );
</script>

<div
  bind:this={stackEl}
  aria-keyshortcuts={keyShortcuts}
  aria-label={label}
  class={["stack", { selected }]}
  {style}
  {draggable}
  ondblclick={onAutoMove}
  ondragstart={onDragStart}
  ondragover={onDragOver}
  ondrop={onDrop}
  onclick={onSelect}
  onkeydown={onKeyDown}
  role="button"
  tabindex={nested ? undefined : 0}
>
  <div aria-hidden={nested ? undefined : "true"}>
    {#if cards.length === 0}
      <Card empty />
    {:else}
      <Card card={hidden ? null : cards[0]} stack="left" />
    {/if}
    {#if cards.length > 1}
      <div class="nested" style="left: {stackOffsetEm(size)}em">
        <Stack
          cards={cards.slice(1)}
          capacity={capacity - 1}
          nested={true}
          {closed}
          {index}
          {isDraggableFn}
          {selectedCardsN}
        />
      </div>
    {/if}
  </div>
  {#if shortcut}
    <kbd aria-hidden="true" class={{ visible: showShortcut }}>{shortcut}</kbd>
  {/if}
</div>

<style lang="sass">
  .stack
    position: relative

    &.selected
      bottom: 0.666em

    &:focus-visible
      border-radius: 0.25em
      outline: 4px solid black
      outline-offset: 4px

  kbd
    position: absolute
    top: 100%
    left: 50%
    transform: translateX(-50%)
    // Fixed distance to always cover the focus outline, which is 4-8px from the stack
    margin-top: 3px
    padding: 0 0.25em

    // Fit the text into the gap between the stacks, close to the stack above
    font-family: inherit
    font-size: 0.6em
    font-weight: 600
    line-height: 1

    opacity: 0
    pointer-events: none
    transition: opacity 125ms

    &.visible
      opacity: 1

  // Display the text on top of the outline
  .stack:focus-visible > kbd
    background: var(--background)
    z-index: 1

  .nested
    position: absolute
    top: 0
</style>
