export const Color = {
  Black: 'black',
  Red: 'red',
} as const;

export type Color = (typeof Color)[keyof typeof Color];
