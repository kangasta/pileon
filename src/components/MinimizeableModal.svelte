<script lang="ts">
  import type { Snippet } from "svelte";

  import Icon from "./Menu/Icon.svelte";
  import Modal from "./Modal.svelte";

  interface IProps {
    title: string;
    position?: "left" | "center";
    children: Snippet;
  }

  let { title, position = "center", children }: IProps = $props();

  let open = $state(true);

  const onClose = () => {
    open = false;
  };

  const onOpen = () => {
    open = true;
  };
</script>

{#if open}
  <Modal {title} {position} closeIcon="Minimize" {onClose}>
    {@render children()}
  </Modal>
{/if}
<button class="minimized-modal {open ? '' : 'open'}" onclick={onOpen}>
  <Icon icon="OpenModal" />
  <span class="title">{title}</span>
</button>

<style lang="sass">
  .minimized-modal
    position: fixed
    bottom: -4rem
    right: 1.5rem
    z-index: 2

    appearance: none
    background: var(--background-modal)
    border: 2px solid var(--text-primary)
    color: inherit
    border-radius: 0.5em
    cursor: pointer
    padding: 0.33em 0.66em 1.33rem 0.5em

    // Disable blue tap-highlight on mobile chrome
    -webkit-tap-highlight-color: transparent

    display: flex
    align-items: center
    gap: 0.25em
    font-size: 1rem

    box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.75)

    transition: bottom 125ms, box-shadow 125ms, transform 125ms

    &.open
      bottom: -1rem

    // Touch devices would keep the hover styles after a tap
    @media (hover: hover) and (pointer: fine)
      &:hover
        transform: translateY(-0.15rem)

    &:active
      box-shadow: 0 0.25rem 1rem rgba(0, 0, 0, 0.75)
      transform: translateY(0.1rem)

    // Leave a small gap between the borders and the focus outline
    &:focus-visible
      outline: none

      &::after
        content: ""
        position: absolute
        inset: 2px
        // The bottom of the button is outside of the window
        bottom: 1rem
        border: 2px solid black
        border-radius: 0.25rem

    :global(svg)
      height: 1.5em
      vertical-align: top
      margin-right: 0.25em
</style>
