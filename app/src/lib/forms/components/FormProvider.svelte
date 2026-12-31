<script lang="ts">
  import type { Snippet } from 'svelte';
  import { setFormContext } from '../form-context.ts';
  import type { ProvidedForm } from '../types.ts';

  let { form, children }: { form: ProvidedForm; children: Snippet } = $props();

  // A copy: TanStack Form drops the error of the form when any field changes or loses the focus, and
  // the message has to stay until the next submission.
  let error = $state<string>();

  const submit = async () => {
    if (form.state.isSubmitting) return false;

    error = undefined;
    // TanStack Form refuses to submit while a field still has an error from the previous answer.
    form.setErrorMap({ onSubmit: { fields: {} } });

    await form.handleSubmit();

    const submitError = form.state.errorMap.onSubmit;
    error = typeof submitError === 'string' ? submitError : undefined;
    return true;
  };

  setFormContext({
    get form() {
      return form;
    },
    get error() {
      return error;
    },
    submit,
  });
</script>

{@render children()}
