import type { Coin } from "@/types/coin";

export const normalizeTerm = (value: string) => value.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

// Teto do cache, o catálogo inteiro da API não cabe em memória sem motivo, e
// recalcular depois de uma limpeza custa menos do que segurar tudo para sempre
const MAX_CACHED_COINS = 5000;

type NormalizedCoin = { name: string; symbol: string };

const normalized = new Map<string, NormalizedCoin>();

// Nome e símbolo normalizados moram fora do React, chaveados por id: sem isso cada tecla
// digitada renormalizaria tudo que já foi paginado, e a ordenação por nome faria o mesmo
const normalizedOf = (coin: Coin): NormalizedCoin => {
  const cached = normalized.get(coin.id);
  if (cached !== undefined) return cached;

  if (normalized.size >= MAX_CACHED_COINS) normalized.clear();

  const entry = { name: normalizeTerm(coin.name), symbol: normalizeTerm(coin.symbol) };
  normalized.set(coin.id, entry);
  return entry;
};

export const nameSortKey = (coin: Coin) => normalizedOf(coin).name;

// Símbolo exato, depois quem começa com o termo, depois quem apenas o contém.
// Sem essa ordem, "bit" devolveria Bitcoin atrás de qualquer moeda com "bit" no meio do nome.
const EXACT_SYMBOL = 0;
const STARTS_WITH = 1;
const CONTAINS = 2;
const NO_MATCH = 3;

const scoreCoin = ({ name, symbol }: NormalizedCoin, term: string) => {
  if (symbol === term) return EXACT_SYMBOL;
  if (name.startsWith(term) || symbol.startsWith(term)) return STARTS_WITH;
  if (name.includes(term) || symbol.includes(term)) return CONTAINS;
  return NO_MATCH;
};

const rankOf = (coin: Coin) => coin.market_cap_rank ?? Number.MAX_SAFE_INTEGER;

// term já tem que vir normalizado.
export const rankCoins = (coins: Coin[], term: string): Coin[] => {
  const matches = coins.flatMap((coin) => {
    const score = scoreCoin(normalizedOf(coin), term);
    return score === NO_MATCH ? [] : [{ coin, score }];
  });

  matches.sort((a, b) => a.score - b.score || rankOf(a.coin) - rankOf(b.coin));

  return matches.map((match) => match.coin);
};
