<script lang="ts">
  import CreditsModal from "./CreditsModal.svelte";

  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  const tag = import.meta.env.VITE_TAG ?? "";
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  const commit = (import.meta.env.VITE_COMMIT ?? "").slice(0, 8);

  let open = $state(false);

  const handleOpen = (e: MouseEvent) => {
    open = true;
    e.stopPropagation();
  };

  const handleClose = () => {
    open = false;
  };
</script>

<footer>
  <div>
    <a href="https://github.com/kangasta/pileon.git" target="_blank">
      kangasta/pileon
    </a>
    {#if commit || tag}
      <span>at {tag} {commit}</span>
    {/if}
  </div>
  <button onclick={handleOpen}>Credits</button>
</footer>

{#if open}
  <CreditsModal onClose={handleClose} />
{/if}

<style>
  footer {
    font-size: 1rem;
    padding: 1rem 0 0.5rem;
    text-align: center;

    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    column-gap: 1.5rem;
  }

  /* Match the style of the links */
  button {
    background: none;
    border: none;
    color: inherit;
    cursor: pointer;
    font: inherit;
    padding: 0;
    text-decoration: underline;
  }

  button:hover,
  button:focus {
    outline: none;
    text-decoration-style: double;
  }

  /* Leave more space for the cards on narrow displays */
  @media (max-width: 30rem) {
    footer {
      padding-top: 0.75rem;
    }
  }
</style>
