<script lang="ts">
  import * as focusTrap from "focus-trap";
  import { onMount, type Snippet } from "svelte";

  import { randomString } from "../utils/components";

  import IconButton from "./Menu/IconButton.svelte";
  import type { IIconName } from "./Menu/icons";

  interface IProps {
    title: string;
    position?: "left" | "center";
    closeIcon?: IIconName;
    onClose: () => void;
    children: Snippet;
  }

  let {
    title,
    position = "center",
    closeIcon = "Close",
    onClose,
    children,
  }: IProps = $props();

  const id = `modal-${randomString()}`;
  const titleId = `${id}-title`;

  let open = $state(false);
  onMount(() => {
    const trap = focusTrap.createFocusTrap(`#${id}`, {
      clickOutsideDeactivates: true,
      onDeactivate: () => handleClose(),
    });
    trap.activate();
    const bodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    setTimeout(() => {
      open = true;
    }, 0);

    return () => {
      trap.deactivate();
      document.body.style.overflow = bodyOverflow;
    };
  });

  const handleClose = () => {
    open = false;
    setTimeout(() => onClose(), 125);
  };

  const windowControlsOnLeft =
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (navigator as any).windowControlsOverlay?.visible &&
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (navigator as any).windowControlsOverlay?.getTitlebarAreaRect().left > 0;
</script>

<div class={["backdrop", { open }]}></div>
<div
  class={[
    "modal",
    position,
    { open, "window-controls-on-left": windowControlsOnLeft },
  ]}
  role="dialog"
  aria-labelledby={titleId}
  {id}
>
  <div class="header">
    <h2 id={titleId}>{title}</h2>
    <div class="close">
      <IconButton icon={closeIcon} label="Close" onClick={handleClose} />
    </div>
  </div>
  <div class="content">
    {@render children()}
  </div>
</div>

<style lang="sass">
  .backdrop
    position: fixed
    top: 0
    left: 0

    height: 100vh
    width: 100vw

    z-index: 4

    backdrop-filter: none
    transition: backdrop-filter 125ms

    &.open
      backdrop-filter: blur(4px)

  .modal
    display: flex
    flex-direction: column

    position: fixed

    background: var(--background-modal)
    border: 2px solid var(--text-primary)
    z-index: 6

    font-size: 1rem
    overflow: hidden

    box-sizing: border-box

    max-width: calc(100% - 1rem)
    border-radius: 0.5em

    &.center
      top: 50%
      left: 50%

      max-height: 90%
      width: 500px

      padding-bottom: 2em

      box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.75)

      opacity: 0
      transform: translate(-50%, -25%) scale(0.25)
      transition: opacity 125ms, transform 125ms

      &.open
        opacity: 1
        transform: translate(-50%, -50%) scale(1)

    &.left
      // Leave a gap between the menu and the window edges, with more space on
      // top and bottom to account for rounded screen corners
      top: 1rem
      bottom: 1rem
      left: 0.5rem

      // Let the content extend to the edges of the menu
      .content
        flex: 1
        margin: 0
        padding: 0

      box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.75)

      opacity: 0
      transform: translateX(-50%)
      transition: opacity 125ms, transform 125ms

      &.open
        opacity: 1
        transform: translateX(0)

      &.window-controls-on-left
        @media (display-mode: window-controls-overlay)
          top: calc(env(titlebar-area-height) + 0.5rem)

    .header
      display: flex
      border-bottom: 2px solid var(--text-primary)

    .close
      position: relative
      display: flex
      // Leave space for the hover animation above the icon
      padding: 0.25rem 0.25rem 0
      border-left: 2px solid var(--text-primary)

      // Display the focus outline around the whole close button area, with a
      // small gap between the borders and the outline
      &:has(:global(button:focus-visible))
        &::after
          content: ""
          position: absolute
          inset: 2px
          border: 2px solid black
          border-radius: 0.25rem
          pointer-events: none

        :global(button)
          outline: none

    .content
      overflow: auto
      scrollbar-color: var(--text-primary) transparent

      // Use padding instead of margin to avoid scrollbar overlapping the text.
      // Leave a small gap to the edge to center the scrollbar in the padding.
      margin-right: 0.15em
      padding: 0 0.85em 0 1em

    h2
      flex: 1
      align-self: center
      font-size: 1.5em
      margin: 0
      padding: 0 1rem
</style>
