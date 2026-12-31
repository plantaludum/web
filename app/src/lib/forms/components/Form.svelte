<script lang="ts">
  import * as Field from '@plantaludum/ui/field';
  import { tick, type Snippet } from 'svelte';
  import type { HTMLFormAttributes } from 'svelte/elements';
  import { getFormContext } from '../form-context.ts';

  let {
    children,
    ...restProps
  }: Omit<HTMLFormAttributes, 'onsubmit' | 'novalidate'> & {
    children: Snippet;
  } = $props();

  const context = getFormContext();

  const submit = async (event: SubmitEvent & { currentTarget: HTMLFormElement }) => {
    event.preventDefault();
    const element = event.currentTarget;
    if (!(await context.submit())) return;

    await tick();
    element.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  };
</script>

<form
  {...restProps}
  novalidate
  onsubmit={submit}
>
  <Field.Group>
    {@render children()}
  </Field.Group>
</form>
