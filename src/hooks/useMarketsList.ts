import { useCallback, useMemo } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { LOCALE } from "@/constants/locale";
import { coinsMarketsInfiniteQuery } from "@/service/queries/coins.queries";
import type { Coin } from "@/types/coin";
import type { MarketSort, MarketTab } from "@/types/market";
import { resolveQueryState } from "@/utils/queryState";
import { nameSortKey } from "@/utils/search";

const change = (coin: Coin) => coin.price_change_percentage_24h ?? 0;

const dedupe = (coins: Coin[]) => {
  const started = Date.now();
  const seen = new Set<string>();
  const unique = coins.filter((coin) => {
    if (seen.has(coin.id)) return false;
    seen.add(coin.id);
    return true;
  });
  if (__DEV__) console.log(`[perf] dedupe: ${coins.length} / ${unique.length} em ${Date.now() - started}ms`);

  return unique;
};

const price = (coin: Coin) => coin.current_price ?? 0;

// Ordenar por nome com colação atravessa para o nativo uma vez por comparação e
// para as 2.500 moedas de dez páginas, o que no ermes custa segundos. A comparação corre sobre
// chaves normalizadas em js, e o colador só desempata quem tem a mesma chabe
const nameCollator = new Intl.Collator(LOCALE);

const SORTERS: Record<Exclude<MarketSort, "default">, (a: Coin, b: Coin) => number> = {
  name: (a, b) => {
    const keyA = nameSortKey(a);
    const keyB = nameSortKey(b);
    if (keyA !== keyB) return keyA < keyB ? -1 : 1;
    return nameCollator.compare(a.name, b.name);
  },
  price_desc: (a, b) => price(b) - price(a),
  price_asc: (a, b) => price(a) - price(b),
  change_desc: (a, b) => change(b) - change(a),
  change_asc: (a, b) => change(a) - change(b),
};

const sortCoins = (coins: Coin[], sort: MarketSort) => {
  if (sort === "default") return coins;

  const started = Date.now();
  const sorted = [...coins].sort(SORTERS[sort]);
  if (__DEV__) console.log(`[perf] ordenacao ${sort}: ${coins.length} itens em ${Date.now() - started}ms`);

  return sorted;
};

const filterByTab = (coins: Coin[], tab: MarketTab) => {
  if (tab === "gainers") return coins.filter((c) => change(c) > 0).sort((a, b) => change(b) - change(a));
  if (tab === "losers") return coins.filter((c) => change(c) < 0).sort((a, b) => change(a) - change(b));
  return coins;
};

export const useMarketsList = (tab: MarketTab, sort: MarketSort = "default") => {
  const { data, isPaused, isError, error, refetch, fetchNextPage, hasNextPage, isFetchingNextPage, dataUpdatedAt } =
    useInfiniteQuery(coinsMarketsInfiniteQuery);

  const isPaginated = tab === "all";

  const pool = useMemo(() => {
    if (!data) return [];
    return isPaginated ? dedupe(data.pages.flat()) : (data.pages[0] ?? []);
  }, [data, isPaginated]);

  const coins = useMemo(() => sortCoins(filterByTab(pool, tab), sort), [pool, tab, sort]);

  const loadMore = useCallback(() => {
    if (!isPaginated || !hasNextPage || isFetchingNextPage) return;
    fetchNextPage();
  }, [isPaginated, hasNextPage, isFetchingNextPage, fetchNextPage]);

  return {
    coins,
    state: resolveQueryState({ hasData: data != null, isPaused, isError, error }),
    refetch,
    loadMore,
    isFetchingMore: isPaginated && isFetchingNextPage,
    updatedAt: dataUpdatedAt,
  };
};
