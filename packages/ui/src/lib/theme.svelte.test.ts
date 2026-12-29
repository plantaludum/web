import { afterEach, expect, it } from 'vitest';
import { cn, textStyles } from './utils.js';

const show = (className: string, text = 'Reconnaître les plantes sauvages') => {
  const element = document.createElement('span');
  element.className = className;
  element.textContent = text;
  document.body.append(element);
  return element;
};

afterEach(() => document.body.replaceChildren());

// Tailwind reads the class names from this file, so they are written in full.
it.each([
  ['text-heading-h1', 'Satoshi Variable', '36px', '400', '40px', 'normal'],
  ['text-label-sm', 'Open Sans Variable', '14px', '600', '20px', 'normal'],
  ['text-body-base', 'Open Sans Variable', '16px', '400', '24px', 'normal'],
  ['text-scientific-name-base', 'Open Sans Variable', '16px', '400', '24px', 'italic'],
])('%s is the text style of the Figma file', (className, family, size, weight, lineHeight, style) => {
  const computed = getComputedStyle(show(className));

  expect(computed.fontFamily.split(',')[0]?.replaceAll('"', '')).toBe(family);
  expect(computed.fontSize).toBe(size);
  expect(computed.fontWeight).toBe(weight);
  expect(computed.lineHeight).toBe(lineHeight);
  expect(computed.fontStyle).toBe(style);
});

it('shows a heading in the text typeface, at the same size, when Satoshi is missing', async () => {
  await document.fonts.load('400 36px "Open Sans Variable"');
  // Satoshi may be installed on the machine. A face that covers no letter hides it.
  const hidden = document.createElement('style');
  hidden.textContent = ['Satoshi Variable', 'Satoshi']
    .map((family) => `@font-face { font-family: '${family}'; src: url('/none.woff2'); unicode-range: U+0; }`)
    .join('\n');
  document.head.append(hidden);

  const width = (className: string) => show(`block w-max ${className}`).getBoundingClientRect().width;
  expect(getComputedStyle(show('text-heading-h1')).fontSize).toBe('36px');
  expect(width('text-heading-h1')).toBeCloseTo(width('text-heading-h1 font-sans'), 1);
  expect(width('text-heading-h1')).not.toBeCloseTo(width('text-heading-h1 font-mono'), 1);

  hidden.remove();
});

it.each(textStyles)('cn keeps text-%s next to a text colour, and replaces it with another size', (style) => {
  expect(cn(`text-${style}`, 'text-muted-foreground')).toBe(`text-${style} text-muted-foreground`);
  expect(cn(`text-${style}`, 'text-sm')).toBe('text-sm');
});
