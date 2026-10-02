import { useMemo } from "react";
import type { Coin } from "@/types/coin";
import { buildSearchIndex, normalizeTerm, rankCoins } from "@/utils/search";

export const useCoinSearch = (coins: Coin[], rawTerm: string, enabled = true) => {
  const term = normalizeTerm(rawTerm);
  const isActive = enabled && term.length > 0;

  // O índice fica preso à lista, e não ao termo: sem isso cada tecla digitada
  // renormalizaria o nome e o símbolo de todas as moedas já carregadas
  const index = useMemo(() => (isActive ? buildSearchIndex(coins) : []), [isActive, coins]);

  const results = useMemo(() => (isActive ? rankCoins(index, term) : coins), [isActive, index, term, coins]);

  return { term, results };
};
