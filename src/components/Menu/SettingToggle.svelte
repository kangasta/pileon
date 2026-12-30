<script lang="ts">
  import type { Snippet } from "svelte";

  import { settings, type ISettings } from "../../stores";

  interface IProps {
    target: keyof ISettings;
    value: string;
    /** Content of the button. Defaults to the value. */
    children?: Snippet;
  }

  let { target, value, children }: IProps = $props();

  const { update } = settings;

  const pressed = $derived($settings[target] === value);

  const onClick = () => {
    if (!pressed) {
      update((prev) => ({ ...prev, [target]: value }));
    }
  };
</script>

<button
  aria-pressed={pressed ? "true" : "false"}
  class={{ pressed, item: children !== undefined }}
  disabled={pressed}
  onclick={onClick}
>
  {#if children}{@render children()}{:else}{value}{/if}
</button>

<style lang="sass">
  button
    position: relative
    display: flex
    align-items: center
    justify-content: center
    gap: 0.375em

    appearance: none
    background: var(--background-modal)
    border: none
    border-radius: 0
    color: var(--text-primary)
    cursor: pointer
    flex: auto
    font: inherit
    padding: 0.625rem 0.25rem

    // Disable blue tap-highlight on mobile chrome
    -webkit-tap-highlight-color: transparent

    // Display game selection as a list item
    &.item
      justify-content: space-between
      // Align the center of the indicator with the center of the close button
      padding: 0.875rem 1.3125rem 0.875rem 1rem

      // Display the indicator at the end of the line
      &::before
        order: 1

    // Touch devices would keep the hover styles after a tap
    @media (hover: hover) and (pointer: fine)
      &:hover
        background: var(--background-highlight)

    // Indicate the selected value with a filled circle
    &::before
      content: ""
      flex: none
      box-sizing: border-box
      width: 0.625rem
      height: 0.625rem
      border: 2px solid currentColor
      border-radius: 50%

    &.pressed
      background: var(--background-modal)
      cursor: default

      &::before
        background: currentColor

    // Leave a small gap between the borders and the focus outline
    &:focus-visible
      outline: none

      &::after
        content: ""
        position: absolute
        inset: 2px
        border: 2px solid black
        border-radius: 0.25rem
</style>
