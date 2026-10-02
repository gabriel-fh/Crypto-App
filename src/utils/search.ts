import type { Coin } from "@/types/coin";

export const normalizeTerm = (value: string) => value.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

// Teto do cache de chaves, o catálogo inteiro da API não cabe em memória sem motivo, e
// recalcular depois de uma limpeza custa menos do que segurar tudo para sempre
const MAX_SORT_KEYS = 5000;

const sortKeys = new Map<string, string>();

// A chave sai do nome, que não muda, então vale guardar, sem isso cada reordenação
// vai mexer na lista toda
export const nameSortKey = ({ id, name }: { id: string; name: string }) => {
  const cached = sortKeys.get(id);
  if (cached !== undefined) return cached;

  if (sortKeys.size >= MAX_SORT_KEYS) sortKeys.clear();

  const key = normalizeTerm(name);
  sortKeys.set(id, key);
  return key;
};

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

// term já tem que vir normalizado.
export const rankCoins = (index: SearchableCoin[], term: string): Coin[] => {
  const matches = index.flatMap((entry) => {
    const score = scoreCoin(entry, term);
    return score === NO_MATCH ? [] : [{ coin: entry.coin, score }];
  });

  matches.sort((a, b) => a.score - b.score || rankOf(a.coin) - rankOf(b.coin));

  return matches.map((match) => match.coin);
};
