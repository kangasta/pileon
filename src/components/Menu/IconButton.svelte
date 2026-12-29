<script lang="ts">
  import { randomString } from "../../utils/components";

  import Icon from "./Icon.svelte";
  import type { IIconName } from "./icons";

  interface IProps {
    icon: IIconName;
    label: string;
    onClick: (e: MouseEvent) => void;
  }

  let { icon, label, onClick }: IProps = $props();

  const labelId = `${randomString()}-label`;
</script>

<!-- The <div> element has a child <button> element that handles keyboard interaction -->
<!-- svelte-ignore a11y_no_static_element_interactions, a11y_click_events_have_key_events -->
<div onclick={onClick} class="icon-button clickable">
  <div class="content">
    <button aria-labelledby={labelId} class="clickable" onclick={onClick}>
      <div>
        <Icon {icon} />
      </div>
    </button>
    <div class="label" id={labelId}>{label}</div>
  </div>
</div>

<style lang="sass">
  div.icon-button
    display: inline-flex
    flex-direction: column
    justify-content: center
    position: relative
    box-sizing: border-box
    height: 3.625rem
    // Leave space for the hover animation above the icon
    padding-top: 0.25rem

    // Disable blue tap-highlight on mobile chrome
    -webkit-tap-highlight-color: transparent

    // Touch devices would keep the hover styles after a tap
    @media (hover: hover) and (pointer: fine)
      &:hover button
        transform: scale(1.05) translateY(-0.0625rem)

    &:active button
      transform: scale(1.05)
      transition: none

    // Display the focus outline around both the icon and the label, with a
    // small gap between the outline and possible borders around the button
    &:has(button:focus-visible)
      &::after
        content: ""
        position: absolute
        inset: 2px
        border: 2px solid black
        border-radius: 0.25rem
        pointer-events: none

      button
        outline: none

  div.content
    display: inline-flex
    flex-direction: column
    align-items: center

  .clickable
    cursor: pointer

  button
    appearance: none
    background: transparent
    border: 0px none
    color: inherit
    padding: 0
    margin: 0 0.75rem
    transition: transform 125ms

    &:focus-visible
      outline: 2px solid black
      border-radius: 0.5em

    :global(svg)
      // Avoid extra space for text descenders below the icon
      display: block
      height: 1.75rem

  div.label
    font-size: 0.8125rem
    font-weight: 400
    margin-top: 0.0625rem
</style>
