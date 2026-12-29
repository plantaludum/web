/** The halo that shows the focus: the width and the opacity of the outer shadow, if there is one. */
export function focusHalo(element: Element) {
  const halo = /([^()]*\([^()]*\)|\S+) 0px 0px 0px 3px(?! inset)/.exec(getComputedStyle(element).boxShadow);
  if (!halo?.[1]) return undefined;
  return { width: '3px', alpha: Number(/[/,]\s*([\d.]+)\)$/.exec(halo[1])?.[1] ?? 1) };
}
