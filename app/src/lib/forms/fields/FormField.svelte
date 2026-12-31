<script lang="ts">
  import * as Field from '@plantaludum/ui/field';
  import type { AnyFieldApi } from '@tanstack/svelte-form';
  import type { Snippet } from 'svelte';
  import { getFormContext } from '../form-context.ts';
  import type { ControlAttributes, FieldProps } from '../types.ts';

  let {
    name,
    label,
    description,
    orientation = 'vertical',
    control,
  }: FieldProps & {
    /** `horizontal` puts the label next to the control, as a checkbox needs. */
    orientation?: 'vertical' | 'horizontal';
    /** Spreads the attributes on the control, and binds its value to the field. */
    control: Snippet<[ControlAttributes, AnyFieldApi]>;
  } = $props();

  const context = getFormContext();
  const uid = $props.id();
  const id = $derived(`${uid}-${name}`);
  const descriptionId = $derived(`${id}-description`);
  const errorId = $derived(`${id}-error`);

  // The schema gives objects, and the submit function gives texts.
  const toMessages = (errors: unknown[]) => {
    const messages = errors.map((error) =>
      typeof error === 'string' ? error : (error as { message?: string } | undefined)?.message,
    );
    return [...new Set(messages)].filter((message) => message !== undefined && message !== '');
  };

  // Not `handleBlur`: it validates, which drops an error of the server from a value nobody corrected.
  const markBlurred = (field: AnyFieldApi) => field.setMeta((meta) => ({ ...meta, isTouched: true, isBlurred: true }));
</script>

<context.form.Field {name}>
  {#snippet children(field)}
    {const messages = $derived(toMessages(field.state.meta.errors))}
    {const invalid = $derived(messages.length > 0)}

    {#snippet labelText()}
      <Field.Label for={id}>{label}</Field.Label>
    {/snippet}

    {#snippet controlWithAttributes()}
      {@render control(
        {
          id,
          name,
          'aria-invalid': invalid,
          'aria-describedby': [invalid && errorId, description && descriptionId].filter(Boolean).join(' ') || undefined,
          onblur: () => markBlurred(field),
        },
        field,
      )}
    {/snippet}

    {#snippet help()}
      {#if description}
        <Field.Description id={descriptionId}>{description}</Field.Description>
      {/if}
      <Field.Error
        id={errorId}
        errors={messages.map((message) => ({ message }))}
      />
    {/snippet}

    <Field.Field
      {orientation}
      data-invalid={invalid}
    >
      {#if orientation === 'horizontal'}
        {@render controlWithAttributes()}
        <Field.Content>
          {@render labelText()}
          {@render help()}
        </Field.Content>
      {:else}
        {@render labelText()}
        {@render controlWithAttributes()}
        {@render help()}
      {/if}
    </Field.Field>
  {/snippet}
</context.form.Field>
