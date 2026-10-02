import { useMemo } from "react";
import type { Coin } from "@/types/coin";
import { normalizeTerm, rankCoins } from "@/utils/search";

export const useCoinSearch = (coins: Coin[], rawTerm: string, enabled = true) => {
  const term = normalizeTerm(rawTerm);
  const isActive = enabled && term.length > 0;

  // normalização fica cacheada por id dentro de rankCoins, então
  // digitar só paga o ranqueamento, e moeda nova normaliza uma vez só
  const results = useMemo(() => (isActive ? rankCoins(coins, term) : coins), [isActive, coins, term]);

  return { term, results };
};
