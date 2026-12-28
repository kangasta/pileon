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
  class={{ pressed }}
  disabled={pressed}
  onclick={onClick}
>
  {#if children}{@render children()}{:else}{value}{/if}
</button>

<style lang="sass">
  button
    appearance: none
    background: transparent
    border: none
    color: inherit
    font: inherit
    padding: 0
    text-decoration: underline
    cursor: pointer

    &.pressed
      cursor: default
      text-decoration: none

    &:focus-visible
      outline: 3px solid black
      outline-offset: 2px
      border-radius: 0.125em
</style>
