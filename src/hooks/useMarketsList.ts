import { coinsMarketsInfiniteQuery } from "@/service/queries/coins.queries";
import type { Coin } from "@/types/coin";
import type { MarketSort, MarketTab } from "@/types/market";
import { LOCALE } from "@/constants/locale";
import { resolveQueryState } from "@/utils/queryState";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";

const change = (coin: Coin) => coin.price_change_percentage_24h ?? 0;

const dedupe = (coins: Coin[]) => {
  const seen = new Set<string>();
  return coins.filter((coin) => {
    if (seen.has(coin.id)) return false;
    seen.add(coin.id);
    return true;
  });
};

const price = (coin: Coin) => coin.current_price ?? 0;

const SORTERS: Record<Exclude<MarketSort, "default">, (a: Coin, b: Coin) => number> = {
  name: (a, b) => a.name.localeCompare(b.name, LOCALE),
  price_desc: (a, b) => price(b) - price(a),
  price_asc: (a, b) => price(a) - price(b),
  change_desc: (a, b) => change(b) - change(a),
  change_asc: (a, b) => change(a) - change(b),
};

// "default" preserva o que cada aba já entrega: capitalização em Todas, variação em Alta e Baixa.
const sortCoins = (coins: Coin[], sort: MarketSort) => (sort === "default" ? coins : [...coins].sort(SORTERS[sort]));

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
