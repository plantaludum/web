import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const css = readFileSync(path.join(import.meta.dirname, 'theme.css'), 'utf8');

/** The tokens that a block of theme.css declares, by name. */
const tokens = (selector: string) => {
  const block = css.match(new RegExp(`^${selector.replace('.', '\\.')} \\{\\n([\\s\\S]*?)\\n\\}`, 'm'))?.[1] ?? '';
  return new Map([...block.matchAll(/--([\w-]+): (#[0-9a-f]{6});/g)].map(([, name = '', value = '']) => [name, value]));
};

const themes = { light: tokens(':root'), dark: tokens('.dark') };

const names = [
  'background foreground card card-foreground popover popover-foreground',
  'primary primary-foreground primary-border secondary secondary-foreground secondary-border',
  'muted muted-foreground accent accent-foreground',
  'destructive destructive-foreground destructive-border brand brand-foreground',
  'success success-foreground warning warning-foreground info info-foreground',
  'border input ring chart-1 chart-2 chart-3 chart-4 chart-5',
  'sidebar sidebar-foreground sidebar-primary sidebar-primary-foreground',
  'sidebar-accent sidebar-accent-foreground sidebar-border sidebar-ring',
].flatMap((line) => line.split(' '));

type Color = [number, number, number];

const parse = (hex: string): Color => [1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16)) as Color;

/** `top` drawn over `bottom` with an opacity, as `bg-primary/80` does. */
const over = (top: Color, bottom: Color, opacity: number) =>
  top.map((channel, at) => channel * opacity + (bottom[at] ?? 0) * (1 - opacity)) as Color;

const luminance = (color: Color) => {
  const [r, g, b] = color.map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  }) as Color;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contrast = (one: Color, other: Color) => {
  const [low = 0, high = 0] = [luminance(one), luminance(other)].sort((a, b) => a - b);
  return (high + 0.05) / (low + 0.05);
};

describe.each(Object.entries(themes))('%s theme', (_, theme) => {
  const color = (name: string) => parse(theme.get(name) ?? '');

  it('declares every token of the Figma file', () => {
    expect([...theme.keys()].sort()).toEqual([...names].sort());
  });

  it.each([
    ...names.filter((name) => name.endsWith('-foreground')).map((name) => [name, name.replace('-foreground', '')]),
    ['foreground', 'background'],
    ['muted-foreground', 'background'],
    ['muted-foreground', 'card'],
    ['muted-foreground', 'popover'],
    ['destructive', 'background'],
    ['destructive', 'card'],
    ['success', 'popover'],
    ['warning', 'popover'],
    ['info', 'popover'],
  ])('%s is readable on %s', (text, surface) => {
    expect(contrast(color(text ?? ''), color(surface ?? ''))).toBeGreaterThanOrEqual(4.5);
  });

  it.each([
    ['primary-foreground', 'primary', 0.8],
    ['destructive', 'destructive', 0.1],
    ['destructive', 'destructive', 0.2],
  ])('%s is readable on %s at an opacity of %d', (text, surface, opacity) => {
    const surfaces = [color('background'), color('card')];
    for (const below of surfaces) {
      expect(contrast(color(text), over(color(surface), below, opacity))).toBeGreaterThanOrEqual(4.5);
    }
  });
});

it('maps every colour to Tailwind', () => {
  for (const name of names) expect(css).toContain(`--color-${name}: var(--${name});`);
});
