<script lang="ts">
  import * as AlertDialog from '../src/lib/components/ui/alert-dialog/index.js';
  import * as Dialog from '../src/lib/components/ui/dialog/index.js';
  import * as Drawer from '../src/lib/components/ui/drawer/index.js';
  import * as Sheet from '../src/lib/components/ui/sheet/index.js';

  const surfaces = { Dialog, 'Alert dialog': AlertDialog, Sheet, Drawer };

  let { surface }: { surface: keyof typeof surfaces } = $props();

  const Surface = $derived(surfaces[surface] as typeof Dialog);
</script>

<Surface.Root>
  <Surface.Trigger>Open</Surface.Trigger>
  <Surface.Content>
    <Surface.Title>{surface}</Surface.Title>
    <Surface.Description>What it is about.</Surface.Description>
  </Surface.Content>
</Surface.Root>
