export const fileOf = (name: string, type: string, size = 363_000) =>
  new File([new Uint8Array(size)], name, { type, lastModified: 0 });

/** Holds files over a field, then drops them on it. */
export function dropFiles(field: Element, files: File[]) {
  const dataTransfer = new DataTransfer();
  for (const file of files) dataTransfer.items.add(file);
  for (const type of ['dragover', 'drop']) {
    field.dispatchEvent(new DragEvent(type, { dataTransfer, bubbles: true, cancelable: true }));
  }
}
