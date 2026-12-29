import type { HTMLInputAttributes } from 'svelte/elements';

/** The browser checks neither limit on a dropped file, so the components do. The server must too. */
export interface FileLimits {
  /** As the attribute of a native input: extensions and types, such as `.pdf,image/*`. */
  accept?: string;
  /** In bytes. A size is shown in decimal units: `5_000_000` reads "5 MB". */
  maxSize?: number;
}

export type FileFieldProps = Pick<
  HTMLInputAttributes,
  'aria-label' | 'aria-labelledby' | 'aria-describedby' | 'aria-invalid' | 'onblur'
> & {
  /** The id that the `for` of a label points to. */
  id?: string;
  name?: string;
  disabled?: boolean;
  required?: boolean;
  class?: string;
} & FileLimits;
