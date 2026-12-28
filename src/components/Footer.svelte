<script lang="ts">
  import { settings } from "../stores";

  const title = $derived(
    $settings.game === "deck" ? "Deck of cards" : "Pileon solitaire",
  );

  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  const tag = import.meta.env.VITE_TAG ?? "";
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  const commit = (import.meta.env.VITE_COMMIT ?? "").slice(0, 8);
</script>

<footer>
  <h1>{title}</h1>
  <div>
    <a href="https://github.com/kangasta/pileon.git" target="_blank">
      kangasta/pileon
    </a>
    {#if commit || tag}
      <span>at {tag} {commit}</span>
    {/if}
  </div>
</footer>

<style>
  footer {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    column-gap: 1rem;
    font-size: 1rem;
    padding: 1rem 0 0.5rem;
    text-align: center;
  }

  /* Keep the content on a single line to leave space for the cards. */
  @media (max-width: 22rem) {
    footer {
      font-size: 0.875rem;
    }
  }

  h1 {
    font: inherit;
    margin: 0;
  }
</style>
