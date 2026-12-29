<script lang="ts">
  import { actions, settings } from "../../stores";
  import Modal from "../Modal.svelte";

  import IconButton from "./IconButton.svelte";
  import SettingToggle from "./SettingToggle.svelte";

  const title = $derived($settings.game === "deck" ? "Deck" : "Pileon");

  const options = [
    {
      target: "colors",
      label: "Colors",
      values: ["default", "standard", "four-color"],
    },
    {
      target: "size",
      label: "Size",
      values: ["default", "bridge", "poker", "small"],
    },
    { target: "shortcuts", label: "Shortcuts", values: ["on", "off"] },
  ] as const;

  let open = $state(false);

  const handleOpen = (e: MouseEvent) => {
    open = true;
    e.stopPropagation();
  };

  const handleClose = () => {
    open = false;
  };

  let menuEl: Element;
  let belowTitlebar = $state("");
  const handleResize = () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    if (!(navigator as any).windowControlsOverlay?.visible) {
      return;
    }

    const menuRect = menuEl.getBoundingClientRect();
    const titlebarRect =
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (navigator as any).windowControlsOverlay?.getTitlebarAreaRect();

    if (
      titlebarRect.left > menuRect.left ||
      titlebarRect.right < menuRect.right
    ) {
      belowTitlebar = "below-titlebar";
    } else {
      belowTitlebar = "";
    }
  };
  // Check the position also when the width of the menu changes
  $effect(() => {
    void [$actions, title];
    handleResize();
  });
</script>

<svelte:window onresize={handleResize} />
<header class="titlebar">
  <div class="window-controls"></div>
  <div bind:this={menuEl} class="menu {belowTitlebar}">
    <h1>{title}</h1>
    <div class="buttons">
      <IconButton icon="Menu" label="Menu" onClick={handleOpen} />
      {#if $actions.help !== undefined}
        <IconButton icon="Help" label="Help" onClick={$actions.help} />
      {/if}
      {#if $actions.shuffle !== undefined}
        <IconButton icon="Shuffle" label="Shuffle" onClick={$actions.shuffle} />
      {/if}
      {#if $actions.undo !== undefined}
        <IconButton icon="Undo" label="Undo" onClick={$actions.undo} />
      {/if}
    </div>
  </div>
  <div class="window-controls"></div>
</header>

{#if open}
  <Modal onClose={handleClose} position="left" title="Menu">
    <div class="drawer">
      <ul>
        <li>
          <SettingToggle target="game" value="pileon">
            Pileon solitaire
          </SettingToggle>
        </li>
        <li>
          <SettingToggle target="game" value="deck">
            Deck of cards
          </SettingToggle>
        </li>
      </ul>
      <div class="whitespace"></div>
      <h3>Settings</h3>
      <div class="settings">
        {#each options as { target, label, values } (target)}
          <div role="group" aria-labelledby="setting-{target}">
            <div class="label" id="setting-{target}">{label}</div>
            <div class="values">
              {#each values as value (value)}
                <SettingToggle {target} {value} />
              {/each}
            </div>
          </div>
        {/each}
      </div>
    </div>
  </Modal>
{/if}

<style lang="sass">
  .titlebar
    app-region: drag
    display: flex
    margin-bottom: 0.25em

    // Leave more space for the cards on narrow displays
    @media (max-width: 30rem)
      margin-bottom: 0

  .window-controls
    flex: 1
    height: env(titlebar-area-height, auto)

  .menu
    app-region: no-drag
    display: flex
    margin-top: 0.5rem
    border: 2px solid var(--text-primary)
    border-radius: 0.5rem

    // Ensure sufficient contrast (4.5:1) between the background and the buttons
    background: color-mix(in srgb, var(--background) 80%, White)
    color: color-mix(in srgb, var(--text-primary) 55%, Black)

    transition: margin-top 125ms

    &.below-titlebar
      margin-top: env(titlebar-area-height)

    h1
      display: flex
      align-items: center
      justify-content: center
      margin: 0
      padding: 0 1rem
      border-right: 2px solid var(--text-primary)
      font-size: 1.25rem
      font-weight: 600
      white-space: nowrap

    .buttons
      display: flex
      justify-content: center
      // Leave space for the hover animation above the icons
      padding: 0.25rem 0.25rem 0

    // Display the title above the buttons on narrow displays
    @media (max-width: 30rem)
      flex-direction: column

      h1
        padding: 0.125rem 1rem
        border-right: none
        border-bottom: 2px solid var(--text-primary)
        font-size: 1rem

  .drawer
    display: flex
    height: 100%
    width: 20rem
    max-width: 100%
    flex-direction: column

    ul
      list-style-type: none
      margin: 0
      padding: 0

    li
      display: flex
      border-bottom: 2px solid var(--text-primary)

    .whitespace
      flex: 1
      min-height: 2rem

    h3
      margin: 0
      padding: 0.75rem 1rem
      border-top: 2px solid var(--text-primary)
      border-bottom: 2px solid var(--text-primary)

    .settings
      display: flex
      flex-direction: column
      gap: 0.75rem
      padding: 0.75rem 1rem 1rem

    .label
      font-size: 0.875rem
      margin-bottom: 0.25rem

    // Use the background as a border between the values
    .values
      display: flex
      gap: 2px
      overflow: hidden
      background: var(--text-primary)
      border: 2px solid var(--text-primary)
      border-radius: 0.5rem
      font-size: 0.875rem
</style>
