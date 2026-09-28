import { useCallback, useMemo, useState } from "react";
import type { KeypadKey } from "@/constants/keypad";
import { formatAmountInput, nextAmountInput, parseAmountInput } from "@/utils/amountInput";

export const useAmountInput = () => {
  const [raw, setRaw] = useState("");

  const pressKey = useCallback((key: KeypadKey) => {
    setRaw((current) => nextAmountInput(current, key));
  }, []);

  return useMemo(
    () => ({
      raw,
      value: parseAmountInput(raw),
      formatted: formatAmountInput(raw),
      pressKey,
    }),
    [raw, pressKey],
  );
};
