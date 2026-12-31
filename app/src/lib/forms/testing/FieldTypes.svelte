<!--
  A test of types, which `npm run check` runs: a field that takes a wrong name must not compile.
  It is never rendered. An error that is no longer reported makes its comment fail the check.
-->
<script lang="ts">
  import * as z from 'zod';
  import { createAppForm } from '../create-app-form.svelte.ts';

  const form = createAppForm({
    schema: z.object({
      text: z.string(),
      choice: z.enum(['a', 'b']),
      flag: z.boolean(),
      address: z.object({ city: z.string() }),
    }),
    defaultValues: { text: '', choice: 'a', flag: false, address: { city: '' } },
    submit: async () => {},
  });
</script>

<form.TextField
  name="address.city"
  label="A nested name"
/>
<form.SelectField
  name="choice"
  label="A union of literals"
  options={[]}
/>
<form.SwitchField
  name="flag"
  label="A boolean"
/>

<form.TextField
  // @ts-expect-error the schema has no such field
  name="unknown"
  label="Unknown name"
/>
<form.TextField
  // @ts-expect-error the field is a boolean
  name="flag"
  label="Text field of a boolean"
/>
<form.CheckboxField
  // @ts-expect-error the field is a text
  name="text"
  label="Checkbox field of a text"
/>
