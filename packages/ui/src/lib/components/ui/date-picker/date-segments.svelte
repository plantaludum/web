<script lang="ts">
  import { DateField } from 'bits-ui';
  import { useLabels } from '#lib/labels/context.js';
  import type { DateFieldInputSnippetProps } from 'bits-ui';

  let {
    segments,
    labelledBy,
    describedBy,
    invalid,
    refused,
  }: {
    segments: DateFieldInputSnippetProps['segments'];
    /** The ids of the elements that name the date, read after the name of each segment. */
    labelledBy: string;
    describedBy: string | null | undefined;
    invalid: boolean;
    /** The date is outside of the limits. Said once it is written: a year goes through 2, 20 and 202. */
    refused: boolean;
  } = $props();

  const text = useLabels();

  /** The placeholder of a part, such as "dd", is made of letters. */
  const isEmpty = (value: string) => !/\p{Nd}/u.test(value);

  let hasFocus = $state(false);

  const names = $derived(new Intl.DisplayNames(text.locale, { type: 'dateTimeField' }));
  const firstPart = $derived(segments.find(({ part }) => part !== 'literal')?.part);
</script>

<span
  class="flex"
  onfocusin={() => (hasFocus = true)}
  onfocusout={() => (hasFocus = false)}
>
  {#each segments as { part, value }, index (index)}
    {#if part === 'literal'}
      <DateField.Segment
        {part}
        class="text-muted-foreground"
      >
        {value}
      </DateField.Segment>
    {:else}
      <DateField.Segment {part}>
        {#snippet child({ props })}
          <!-- bits-ui writes its names, its texts and its description in English. -->
          <span
            {...props}
            data-slot="input-group-control"
            data-empty={isEmpty(value) || undefined}
            aria-label="{names.of(part)},"
            aria-labelledby="{props.id} {labelledBy}"
            aria-describedby={part === firstPart ? describedBy : undefined}
            aria-invalid={invalid || (refused && !hasFocus) || undefined}
            aria-valuenow={isEmpty(value) ? undefined : (props['aria-valuenow'] as number)}
            aria-valuetext={isEmpty(value) ? text.labels.empty : (props['aria-valuetext'] as string)}
            class="not-focus:data-empty:text-muted-foreground focus:bg-primary focus:text-primary-foreground rounded-sm px-0.5 tabular-nums outline-none"
          >
            {value}
          </span>
        {/snippet}
      </DateField.Segment>
    {/if}
  {/each}
</span>
