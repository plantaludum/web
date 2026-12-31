<script lang="ts">
  import * as Alert from '@plantaludum/ui/alert';
  import * as Field from '@plantaludum/ui/field';
  import { getFormContext } from '../form-context.ts';

  let { class: className }: { class?: string } = $props();

  const context = getFormContext();
</script>

{#if context.error}
  <Alert.Root
    variant="destructive"
    class={className}
  >
    <!-- For its icon and its color. The alert around it already has the role. -->
    <Field.Error
      role={undefined}
      errors={[{ message: context.error }]}
    />
  </Alert.Root>
{/if}
