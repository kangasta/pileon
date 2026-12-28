<script lang="ts">
  import IconButton from "../../components/Menu/IconButton.svelte";
  import MinimizeableModal from "../../components/MinimizeableModal.svelte";
  import { isCompleted, type Piles } from "../../utils/pileon";
  import { type IEvent } from "../../utils/statistics";

  import StatisticsTable from "./StatisticsTable.svelte";

  interface IProps {
    events: IEvent[];
    piles: Piles;
    shuffle: (e: KeyboardEvent | MouseEvent) => void;
  }

  let { events, piles, shuffle }: IProps = $props();

  const completed = $derived(isCompleted(piles));
</script>

{#if completed}
  <MinimizeableModal title="Completed">
    <StatisticsTable {events} />
    <div class="actions">
      <IconButton icon="Shuffle" label="Shuffle" onClick={shuffle} />
    </div>
  </MinimizeableModal>
{/if}

<style lang="sass">
    .actions
      text-align: center
</style>
