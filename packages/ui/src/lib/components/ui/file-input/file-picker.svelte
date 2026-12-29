<script lang="ts">
  import { cn } from '#lib/utils.js';
  import type { FileFieldProps } from './types.js';

  let {
    ref = $bindable(null),
    dragging = $bindable(false),
    files,
    onpick,
    onreset,
    multiple = false,
    titleId = '',
    browseId,
    browse,
    id,
    disabled = false,
    class: className,
    'aria-label': ariaLabel,
    'aria-labelledby': labelledBy,
    ...inputProps
  }: Omit<FileFieldProps, 'maxSize'> & {
    ref?: HTMLInputElement | null;
    /** Files are held over the box. */
    dragging?: boolean;
    /** The files that the form sends. */
    files: File[];
    onpick: (files: File[]) => void;
    onreset: () => void;
    multiple?: boolean;
    /** The text that names the field when it has no label. */
    titleId?: string;
    /** The text drawn as a button. It is part of the name, for a visitor who asks for it by voice. */
    browseId: string;
    browse: string;
    'data-slot'?: string;
  } = $props();

  const uid = $props.id();
  const inputId = $derived(id ?? `${uid}-input`);

  /** Empty without a label. Undefined until the script runs: the browser then reads the label itself. */
  let labelId = $state<string>();

  const nameId = $derived(labelledBy ?? labelId);

  /** The native field holds the accepted files, also after a drop, a removal or a refusal. */
  const sync = () => {
    if (!ref) return;
    const transfer = new DataTransfer();
    for (const file of files) transfer.items.add(file);
    ref.files = transfer.files;
  };

  $effect(sync);

  const listen = (input: HTMLInputElement) => {
    const box = input.parentElement!;
    const controller = new AbortController();
    const { signal } = controller;

    const [label] = input.labels ?? [];
    labelId = label ? (label.id ||= `${uid}-label`) : '';

    box.addEventListener(
      'dragover',
      (event) => {
        if (!event.dataTransfer?.types.includes('Files')) return;
        // Without this, the browser leaves the page to open the file, even over a disabled field.
        event.preventDefault();
        event.dataTransfer.dropEffect = input.disabled ? 'none' : 'copy';
        dragging = !input.disabled;
      },
      { signal },
    );
    box.addEventListener(
      'dragleave',
      (event) => {
        if (!box.contains(event.relatedTarget as Node | null)) dragging = false;
      },
      { signal },
    );
    box.addEventListener(
      'drop',
      (event) => {
        if (!event.dataTransfer?.types.includes('Files')) return;
        event.preventDefault();
        dragging = false;
        if (!input.disabled) onpick([...event.dataTransfer.files]);
      },
      { signal },
    );
    input.form?.addEventListener('reset', () => onreset(), { signal });

    return () => controller.abort();
  };
</script>

<!--
The native field, transparent, over the whole box that holds it: a click anywhere, the keyboard, a
label and a form work as for any field. The box must be positioned. The empty title removes the
tooltip of the browser.
-->
<input
  type="file"
  bind:this={ref}
  data-slot="file-picker"
  {...inputProps}
  id={inputId}
  {multiple}
  {disabled}
  title=""
  aria-label={ariaLabel && `${ariaLabel} ${browse}`}
  aria-labelledby={(ariaLabel && !labelledBy) || nameId === undefined
    ? undefined
    : `${nameId || titleId} ${browseId}`.trim()}
  class={cn(
    'absolute inset-0 size-full cursor-pointer opacity-0 file:cursor-pointer disabled:cursor-not-allowed',
    className,
  )}
  onchange={(event) => {
    onpick([...(event.currentTarget.files ?? [])]);
    sync();
  }}
  {@attach listen}
/>
