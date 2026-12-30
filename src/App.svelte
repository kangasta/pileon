<script lang="ts">
  import Footer from "./components/Footer.svelte";
  import Menu from "./components/Menu/Menu.svelte";
  import { game } from "./router";
  import { actions } from "./stores";
  import Deck from "./views/Deck.svelte";
  import Pileon from "./views/Pileon";

  const View = $derived($game === "deck" ? Deck : Pileon);

  // Handle global keyboard shortcuts, e.g. undo with ctrl+z.
  const onKeyDown = (e: KeyboardEvent) => {
    if (
      e.key === "z" &&
      (e.ctrlKey || e.metaKey) &&
      $actions.undo !== undefined
    ) {
      $actions.undo(e);
    }
    if (e.key === "F1" && $actions.help !== undefined) {
      $actions.help(e);
    }
  };
</script>

<svelte:head>
  <title>{$game === "deck" ? "Deck of cards" : "Pileon solitaire"}</title>
</svelte:head>
<Menu />
<View />
<svelte:body onkeydown={onKeyDown} />
<Footer />
