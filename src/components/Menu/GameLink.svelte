<script lang="ts">
  import type { Snippet } from "svelte";

  import { game, getGamePath, navigate, type IGame } from "../../router";

  interface IProps {
    target: IGame;
    children: Snippet;
  }

  let { target, children }: IProps = $props();

  const selected = $derived($game === target);

  const onclick = (e: MouseEvent) => {
    // Let the browser handle, for example, opening the link in a new tab
    if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) {
      return;
    }

    e.preventDefault();
    navigate(target);
  };
</script>

<a
  aria-current={selected ? "page" : undefined}
  class={{ selected }}
  href={getGamePath(target)}
  {onclick}
>
  {@render children()}
</a>

<style lang="sass">
  a
    position: relative
    display: flex
    align-items: center
    justify-content: space-between

    color: var(--text-primary)
    flex: auto
    // Align the center of the indicator with the center of the close button
    padding: 0.875rem 1.3125rem 0.875rem 1rem
    text-decoration: none

    // Disable blue tap-highlight on mobile chrome
    -webkit-tap-highlight-color: transparent

    // Touch devices would keep the hover styles after a tap
    @media (hover: hover) and (pointer: fine)
      &:hover
        background: var(--background-highlight)

    // Indicate the selected game with a filled circle at the end of the line
    &::before
      content: ""
      order: 1
      flex: none
      box-sizing: border-box
      width: 0.625rem
      height: 0.625rem
      border: 2px solid currentColor
      border-radius: 50%

    &.selected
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
