export const CLEAR_KEY = "C";
export const BACKSPACE_KEY = "backspace";

export const KEY_ROWS = [
  ["1", "2", "3"],
  ["4", "5", "6"],
  ["7", "8", "9"],
  [CLEAR_KEY, "0", BACKSPACE_KEY],
] as const;

export type KeypadKey = (typeof KEY_ROWS)[number][number];
