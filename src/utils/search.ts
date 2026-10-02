import type { Coin } from "@/types/coin";

export const normalizeTerm = (value: string) => value.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

// Moeda com nome e símbolo já normalizados, para a busca só comparar strings prontas.
export type SearchableCoin = {
  coin: Coin;
  name: string;
  symbol: string;
};

export const buildSearchIndex = (coins: Coin[]): SearchableCoin[] =>
  coins.map((coin) => ({
    coin,
    name: normalizeTerm(coin.name),
    symbol: normalizeTerm(coin.symbol),
  }));

// Símbolo exato, depois quem começa com o termo, depois quem apenas o contém.
// Sem essa ordem, "bit" devolveria Bitcoin atrás de qualquer moeda com "bit" no meio do nome.
const EXACT_SYMBOL = 0;
const STARTS_WITH = 1;
const CONTAINS = 2;
const NO_MATCH = 3;

const scoreCoin = ({ name, symbol }: SearchableCoin, term: string) => {
  if (symbol === term) return EXACT_SYMBOL;
  if (name.startsWith(term) || symbol.startsWith(term)) return STARTS_WITH;
  if (name.includes(term) || symbol.includes(term)) return CONTAINS;
  return NO_MATCH;
};

const rankOf = (coin: Coin) => coin.market_cap_rank ?? Number.MAX_SAFE_INTEGER;

// `term` já tem que vir normalizado.
export const rankCoins = (index: SearchableCoin[], term: string): Coin[] => {
  const matches = index.flatMap((entry) => {
    const score = scoreCoin(entry, term);
    return score === NO_MATCH ? [] : [{ coin: entry.coin, score }];
  });

  matches.sort((a, b) => a.score - b.score || rankOf(a.coin) - rankOf(b.coin));

  return matches.map((match) => match.coin);
};
