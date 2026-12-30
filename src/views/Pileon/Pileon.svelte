<script lang="ts">
  import { onDestroy, onMount } from "svelte";
  import type { Card } from "two-to-seven-triple-draw";

  import Stack from "../../components/Stack.svelte";
  import {
    actions,
    settings,
    type IActions,
    type ISettings,
  } from "../../stores";
  import {
    createCardAppearance,
    type ICardAppearance,
    type ICardSize,
  } from "../../utils/card";
  import {
    deal,
    getDonePiles,
    isDraggableFn,
    drop,
    autoMove,
    getEqualValues,
    calculateDimensions,
    fillerStacks,
    calculateTableEmSize,
    isCompleted,
  } from "../../utils/pileon";
  import {
    getKeyboardLayout,
    getKeyLabel,
    getStackShortcuts,
    type KeyboardLayout,
  } from "../../utils/shortcuts";
  import { getStackDataTransfer, stackWidthEm } from "../../utils/stack";
  import { newEvent } from "../../utils/statistics";

  import CompletedModal from "./CompletedModal.svelte";
  import DeadEndModal from "./DeadEndModal.svelte";
  import PileonHelp from "./PileonHelp.svelte";

  let mainWidth = $state(0);
  let mainHeight = $state(0);
  const defaultSize: ICardSize = $derived(
    mainWidth < 800 || mainHeight < 400 ? "small" : "bridge",
  );

  const getAppearanceFn =
    (fallbackSize: ICardSize) =>
    ({ size, colors, design }: ISettings): ICardAppearance => ({
      size: size === "default" ? fallbackSize : size,
      fourColor: colors === "four-color",
      design,
    });

  const appearance = createCardAppearance(getAppearanceFn("small"));
  $effect.pre(() => {
    appearance.setAppearanceFn(getAppearanceFn(defaultSize));
  });

  let pilesHistory = $state.raw([deal()]);
  let events = $state.raw([newEvent("start")]);
  let selected = $state.raw<[number | undefined, Card[]]>([undefined, []]);

  const piles = $derived(pilesHistory[pilesHistory.length - 1]);
  const donePiles = $derived(getDonePiles(piles));
  const [selectedPile, selectedCards] = $derived(selected);

  let helpOpen = $state(false);
  const help = (e: KeyboardEvent | MouseEvent) => {
    e.stopPropagation();

    helpOpen = true;
  };

  const addEvent = (type: "move" | "undo") => {
    events = [...events, newEvent(type)];
    if (isCompleted(piles)) {
      events = [...events, newEvent("stop")];
    }
  };

  const shuffle = (e: KeyboardEvent | MouseEvent) => {
    e.stopPropagation();

    selected = [undefined, []];
    pilesHistory = [deal()];
    events = [newEvent("start")];
  };

  const undo = (e: KeyboardEvent | MouseEvent) => {
    e.stopPropagation();

    if (pilesHistory.length > 1) {
      selected = [undefined, []];
      pilesHistory = pilesHistory.slice(0, pilesHistory.length - 1);
      addEvent("undo");
    }
  };

  const moveCards = (source: number, target: number, cards: Card[]) => {
    try {
      selected = [undefined, []];
      const nextPiles = drop(piles, source, target, cards);

      pilesHistory = [...pilesHistory, nextPiles];
      addEvent("move");
    } catch (_) {
      // Ignore error for now. The error message could be displayed to the user as well.
    }
  };

  const handleSelect = (target: number) => () => {
    const [source, cards] = selected;

    if (donePiles.includes(target)) {
      return;
    } else if (source === undefined || cards.length === 0) {
      // Select all moveable cards from the pile
      selected = [target, getEqualValues(piles[target])];
    } else if (source === target) {
      // Reduce amount of selected cards by one
      selected = [target, cards.slice(1)];
    } else if (source !== target) {
      // Move cards to the target stack
      moveCards(source, target, cards);
      selected = [undefined, []];
    }
  };

  const handleDrop = (index: number) => (e: DragEvent) => {
    e.preventDefault();

    const { sourceStack, cards } = getStackDataTransfer(e);

    if (sourceStack === index) {
      return;
    }

    moveCards(sourceStack, index, cards);
  };

  const handleAutoMove = (index: number) => () => {
    try {
      selected = [undefined, []];
      const nextPiles = autoMove(piles, index);

      pilesHistory = [...pilesHistory, nextPiles];
      addEvent("move");
    } catch (_) {
      // Ignore error for now. The error message could be displayed to the user as well.
    }
  };

  const size = $derived($appearance.size);
  const d = $derived(calculateDimensions(size, mainWidth, mainHeight));
  const [tableWidth5x3] = $derived(calculateTableEmSize(size, 5, 3));

  const stacks: Stack[] = $state([]);
  const shortcuts = $derived(
    $settings.shortcuts === "on" ? getStackShortcuts(d.columns, d.rows) : [],
  );
  let keyboardLayout = $state.raw<KeyboardLayout>();
  let showShortcuts = $state(false);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Tab") {
      showShortcuts = true;
    }

    const index = shortcuts.indexOf(e.code);
    if (
      index === -1 ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      // Keep the focus in the open dialog
      document.querySelector("[role=dialog]") !== null
    ) {
      return;
    }

    e.preventDefault();
    showShortcuts = true;
    stacks[index].focus();
  };

  const onPointerDown = () => {
    showShortcuts = false;
  };

  onMount(async () => {
    keyboardLayout = await getKeyboardLayout();
  });

  onMount(() => {
    actions.update((prev: IActions) => ({ ...prev, help, shuffle, undo }));
  });

  onDestroy(() => {
    actions.update((prev: IActions) => ({
      ...prev,
      help: undefined,
      shuffle: undefined,
      undo: undefined,
    }));
  });
</script>

<svelte:window onkeydown={onKeyDown} onpointerdown={onPointerDown} />
<main
  bind:clientHeight={mainHeight}
  bind:clientWidth={mainWidth}
  class="pileon deal-{d.columns}x{d.rows}"
  style:font-size="{d.fontSize}px"
  style:max-width="{tableWidth5x3 * 1.25}em"
>
  {#each piles as pile, index (index)}
    <div class="pile">
      <Stack
        bind:this={stacks[index]}
        cards={pile}
        closed={donePiles.includes(index)}
        selectedCardsN={selectedPile === index ? selectedCards.length : 0}
        labelOptions={{ title: `Stack ${index + 1}`, closed: "rank" }}
        {index}
        {isDraggableFn}
        onDrop={handleDrop(index)}
        onAutoMove={handleAutoMove(index)}
        onSelect={handleSelect(index)}
        shortcut={shortcuts[index] &&
          getKeyLabel(shortcuts[index], keyboardLayout)}
        showShortcut={showShortcuts}
      />
    </div>
  {/each}
  {#each fillerStacks(d.columns, d.rows) as _, i (i)}
    <div class="pile" style={`min-width: ${stackWidthEm(4, size)}em`}></div>
  {/each}
</main>
{#if helpOpen}
  <PileonHelp
    onClose={() => {
      helpOpen = false;
    }}
  />
{/if}
<CompletedModal {events} {piles} {shuffle} />
<DeadEndModal {piles} {shuffle} {undo} />

<style lang="sass">
  .pileon
    flex: 1
    flex-wrap: wrap
    font-size: 10px
    display: flex
    align-content: center
    align-items: center
    justify-content: center
    width: 100vw
    column-gap: 1em
    row-gap: 1em
    margin: auto

    @media (max-aspect-ratio: 9/17)
      row-gap: 1em

  .pile
    flex-basis: 16.7% /* Just above 1/6 */

    &.deal-4x4
      flex-basis: 20.1% /* Just above 1/5 */

    &.deal-3x5
      flex-basis: 25.1% /* Just above 1/4 */
</style>
