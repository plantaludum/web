<script lang="ts">
  import * as Tabs from '../src/lib/components/ui/tabs/index.js';

  let { orientation }: { orientation: 'horizontal' | 'vertical' } = $props();
</script>

<Tabs.Root
  value="leaves"
  {orientation}
>
  <Tabs.List variant="line">
    <Tabs.Trigger value="leaves">Leaves</Tabs.Trigger>
    <Tabs.Trigger value="flowers">Flowers of the plant</Tabs.Trigger>
  </Tabs.List>
</Tabs.Root>
