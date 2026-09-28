import { coinsMarketsInfiniteQuery } from "@/service/queries/coins.queries";
import type { Coin } from "@/types/coin";
import type { MarketTab } from "@/types/market";
import { resolveQueryState } from "@/utils/queryState";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useFavoriteIds } from "@/store/favorites.store";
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

const filterByTab = (coins: Coin[], tab: MarketTab, favoriteIds: string[]) => {
  if (tab === "gainers") return coins.filter((c) => change(c) > 0).sort((a, b) => change(b) - change(a));
  if (tab === "losers") return coins.filter((c) => change(c) < 0).sort((a, b) => change(a) - change(b));
  if (tab === "favorites") {
    const byId = new Map(coins.map((coin) => [coin.id, coin]));
    return favoriteIds.map((id) => byId.get(id)).filter((coin): coin is Coin => coin != null);
  }
  return coins;
};

export const useMarketsList = (tab: MarketTab) => {
  const { data, isPaused, isError, error, refetch, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useInfiniteQuery(coinsMarketsInfiniteQuery);

  const favoriteIds = useFavoriteIds();

  const isPaginated = tab === "all";

  const pool = useMemo(() => {
    if (!data) return [];
    return isPaginated ? dedupe(data.pages.flat()) : (data.pages[0] ?? []);
  }, [data, isPaginated]);

  const coins = useMemo(() => filterByTab(pool, tab, favoriteIds), [pool, tab, favoriteIds]);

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
  };
};
