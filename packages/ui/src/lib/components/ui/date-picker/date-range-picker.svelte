<script lang="ts">
  import { DateRangeField } from 'bits-ui';
  import * as Popover from '#lib/components/ui/popover/index.js';
  import { RangeCalendar } from '#lib/components/ui/range-calendar/index.js';
  import { useLabels } from '#lib/labels/context.js';
  import DatePickerField from './date-picker-field.svelte';
  import DateSegments from './date-segments.svelte';
  import { focusDay } from './focus-day.js';
  import { isRefused } from './is-refused.js';
  import type { DateRange } from 'bits-ui';
  import type { DateLimits, DatePickerFieldProps } from './types.js';

  let {
    value = $bindable(),
    open = $bindable(false),
    onValueChange,
    minValue,
    maxValue,
    isDateUnavailable,
    numberOfMonths = 1,
    disabled = false,
    ...fieldProps
  }: {
    value?: DateRange;
    open?: boolean;
    onValueChange?: (value: DateRange) => void;
    numberOfMonths?: number;
  } & DateLimits &
    DatePickerFieldProps = $props();

  const uid = $props.id();
  const text = useLabels();

  let field = $state<HTMLElement | null>(null);
  let content = $state<HTMLElement | null>(null);

  // A copy: the field of bits-ui empties the range that it is given when a date becomes incomplete.
  const range = $derived<DateRange>({ start: value?.start, end: value?.end });

  const change = (next: DateRange) => {
    if (next.start?.toString() === value?.start?.toString() && next.end?.toString() === value?.end?.toString()) return;
    value = next;
    onValueChange?.(next);
  };

  const limits = $derived({ minValue, maxValue, isDateUnavailable });
  const isReversed = $derived(Boolean(range.start && range.end && range.end.compare(range.start) < 0));
</script>

{#snippet date(type: 'start' | 'end', name: string, labelledBy: string)}
  <DateRangeField.Input
    {type}
    id="{uid}-{type}"
  >
    {#snippet child({ props, segments })}
      <div
        {...props}
        role="group"
        aria-label={name}
        aria-describedby={undefined}
      >
        <DateSegments
          {segments}
          labelledBy="{uid}-{type} {labelledBy}"
          describedBy={type === 'start' ? fieldProps['aria-describedby'] : undefined}
          invalid={String(fieldProps['aria-invalid']) === 'true'}
          refused={isRefused(range[type], limits) || (type === 'end' && isReversed)}
        />
      </div>
    {/snippet}
  </DateRangeField.Input>
{/snippet}

<Popover.Root bind:open>
  <DateRangeField.Root
    id="{uid}-field"
    bind:value={() => range, change}
    {minValue}
    {maxValue}
    {disabled}
    locale={text.locale}
  >
    {#snippet child({ props })}
      <DatePickerField
        bind:ref={field}
        groupProps={props}
        text={text.labels.pickDateRange}
        {open}
        {disabled}
        {...fieldProps}
      >
        {#snippet children(labelledBy)}
          {@render date('start', text.labels.startDate, labelledBy)}
          <span
            aria-hidden="true"
            class="text-muted-foreground px-1"
          >
            –
          </span>
          {@render date('end', text.labels.endDate, labelledBy)}
        {/snippet}
      </DatePickerField>
    {/snippet}
  </DateRangeField.Root>
  <Popover.Content
    bind:ref={content}
    customAnchor={field}
    onOpenAutoFocus={focusDay(() => content)}
    class="w-auto p-0"
    align="start"
    aria-label={text.labels.pickDateRange}
  >
    <RangeCalendar
      bind:value={
        () => range,
        (next) => {
          if (next.start && next.end) open = false;
          change(next);
        }
      }
      {minValue}
      {maxValue}
      {isDateUnavailable}
      {numberOfMonths}
    />
  </Popover.Content>
</Popover.Root>
