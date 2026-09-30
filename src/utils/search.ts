import type { Coin } from "@/types/coin";

export const normalizeTerm = (value: string) =>
  value
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");

// Símbolo exato, depois quem começa com o termo, depois quem apenas o contém.
// Sem essa ordem, "bit" devolveria Bitcoin atrás de qualquer moeda com "bit" no meio do nome.
const EXACT_SYMBOL = 0;
const STARTS_WITH = 1;
const CONTAINS = 2;
const NO_MATCH = 3;

const scoreCoin = (coin: Coin, term: string) => {
  const name = normalizeTerm(coin.name);
  const symbol = normalizeTerm(coin.symbol);

  if (symbol === term) return EXACT_SYMBOL;
  if (name.startsWith(term) || symbol.startsWith(term)) return STARTS_WITH;
  if (name.includes(term) || symbol.includes(term)) return CONTAINS;
  return NO_MATCH;
};

const rankOf = (coin: Coin) => coin.market_cap_rank ?? Number.MAX_SAFE_INTEGER;

export const rankCoins = (coins: Coin[], rawTerm: string): Coin[] => {
  const term = normalizeTerm(rawTerm);
  if (!term) return coins;

  const matches = coins.flatMap((coin) => {
    const score = scoreCoin(coin, term);
    return score === NO_MATCH ? [] : [{ coin, score }];
  });

  matches.sort((a, b) => a.score - b.score || rankOf(a.coin) - rankOf(b.coin));

  return matches.map((match) => match.coin);
};
