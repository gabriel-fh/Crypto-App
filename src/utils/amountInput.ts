import { BACKSPACE_KEY, CLEAR_KEY, type KeypadKey } from "@/constants/keypad";
import { formatCurrency } from "@/utils/format";

// Teto de R$ 999.999.999,99: 9 dígitos de reais + 2 de centavos.
const MAX_DIGITS = 11;

export const nextAmountInput = (current: string, key: KeypadKey) => {
  if (key === CLEAR_KEY) return "";
  if (key === BACKSPACE_KEY) return current.slice(0, -1);

  const next = `${current}${key}`.replace(/^0+/, "");
  return next.length > MAX_DIGITS ? current : next;
};

export const parseAmountInput = (raw: string) => Number(raw || "0") / 100;

export const formatAmountInput = (raw: string) => formatCurrency(parseAmountInput(raw));
