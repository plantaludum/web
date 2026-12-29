<script lang="ts">
  import { DateField } from 'bits-ui';
  import { Calendar } from '#lib/components/ui/calendar/index.js';
  import * as Popover from '#lib/components/ui/popover/index.js';
  import { useLabels } from '#lib/labels/context.js';
  import DatePickerField from './date-picker-field.svelte';
  import DateSegments from './date-segments.svelte';
  import { focusDay } from './focus-day.js';
  import { isRefused } from './is-refused.js';
  import type { DateValue } from '@internationalized/date';
  import type { DateLimits, DatePickerFieldProps } from './types.js';

  let {
    value = $bindable(),
    open = $bindable(false),
    onValueChange,
    minValue,
    maxValue,
    isDateUnavailable,
    captionLayout,
    disabled = false,
    ...fieldProps
  }: {
    /** Undefined until the day, the month and the year are all filled. */
    value?: DateValue;
    open?: boolean;
    onValueChange?: (value: DateValue | undefined) => void;
    captionLayout?: 'dropdown' | 'dropdown-months' | 'dropdown-years' | 'label';
  } & DateLimits &
    DatePickerFieldProps = $props();

  const uid = $props.id();
  const text = useLabels();

  let field = $state<HTMLElement | null>(null);
  let content = $state<HTMLElement | null>(null);

  // The field reports each key, even when the date stays incomplete.
  const change = (next: DateValue | undefined) => {
    if (next?.toString() === value?.toString()) return;
    value = next;
    onValueChange?.(next);
  };
</script>

<Popover.Root bind:open>
  <DateField.Root
    bind:value={() => value, change}
    {minValue}
    {maxValue}
    {disabled}
    locale={text.locale}
  >
    <DateField.Input id="{uid}-field">
      {#snippet child({ props, segments })}
        <DatePickerField
          bind:ref={field}
          groupProps={props}
          text={text.labels.pickDate}
          {open}
          {disabled}
          {...fieldProps}
        >
          {#snippet children(labelledBy)}
            <DateSegments
              {segments}
              {labelledBy}
              describedBy={fieldProps['aria-describedby']}
              invalid={String(fieldProps['aria-invalid']) === 'true'}
              refused={isRefused(value, { minValue, maxValue, isDateUnavailable })}
            />
          {/snippet}
        </DatePickerField>
      {/snippet}
    </DateField.Input>
  </DateField.Root>
  <Popover.Content
    bind:ref={content}
    customAnchor={field}
    onOpenAutoFocus={focusDay(() => content)}
    class="w-auto p-0"
    align="start"
    aria-label={text.labels.pickDate}
  >
    <Calendar
      type="single"
      bind:value={
        () => value,
        (next) => {
          // The calendar writes its empty value back when it opens: that is not a choice.
          if (!next && !value) return;
          open = false;
          change(next as DateValue | undefined);
        }
      }
      {minValue}
      {maxValue}
      {isDateUnavailable}
      {captionLayout}
    />
  </Popover.Content>
</Popover.Root>
