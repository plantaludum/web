import { createCn } from 'cn/config';

/** The text utilities of theme.css, without their `text-` prefix. */
export const textStyles = [
  'heading-h1',
  'heading-h2',
  'heading-h3',
  'heading-h4',
  'heading-h5',
  'label-base',
  'label-sm',
  'label-xs',
  'body-lg',
  'body-base',
  'body-sm',
  'body-xs',
  'scientific-name-lg',
  'scientific-name-base',
  'scientific-name-sm',
  'code-sm',
  'code-xs',
] as const;

export const cn = createCn({
  extend: { classGroups: { 'font-size': [{ text: [...textStyles] }] } },
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type WithoutChild<T> = T extends { child?: any } ? Omit<T, 'child'> : T;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type WithoutChildren<T> = T extends { children?: any } ? Omit<T, 'children'> : T;
export type WithoutChildrenOrChild<T> = WithoutChildren<WithoutChild<T>>;
export type WithElementRef<T, U extends HTMLElement = HTMLElement> = T & { ref?: U | null };
