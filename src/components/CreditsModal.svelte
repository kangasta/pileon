<script lang="ts">
  import Modal from "./Modal.svelte";

  interface IProps {
    onClose: () => void;
  }

  let { onClose }: IProps = $props();

  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  const fontLicense = `${import.meta.env.BASE_URL}licenses/big-shoulders-OFL.txt`;
</script>

<Modal {onClose} title="Credits">
  <h3>Big Shoulders</h3>
  <p>
    The ranks on the cards use the
    <a href="https://github.com/xotypeco/big_shoulders" target="_blank">
      Big Shoulders
    </a>
    font. Copyright 2019 The Big Shoulders Project Authors. Licensed under the
    <a href={fontLicense} target="_blank">
      SIL Open Font License, Version 1.1
    </a>.
  </p>
</Modal>
