import { coinsMarketsInfiniteQuery } from "@/service/queries/coins.queries";
import type { Coin } from "@/types/coin";
import { useInfiniteQuery, type InfiniteData } from "@tanstack/react-query";

type MarketsData = InfiniteData<Coin[], number>;
type MarketsSelect = (data: MarketsData) => Coin[];

const selectUniqueCoins = (data: MarketsData) => {
  const seen = new Set<string>();

  return data.pages.flat().filter((coin) => {
    if (seen.has(coin.id)) return false;
    seen.add(coin.id);
    return true;
  });
};

const change = (coin: Coin) => coin.price_change_percentage_24h ?? 0;

const selectMovers = (data: MarketsData, isGainer: boolean) => {
  const result: Coin[] = [];
  const seen = new Set<string>();

  const keep = (coin: Coin) => (isGainer ? change(coin) > 0 : change(coin) < 0);
  const compare = (a: Coin, b: Coin) => (isGainer ? change(b) - change(a) : change(a) - change(b));

  for (const page of data.pages) {
    const coins = page.filter((coin) => keep(coin) && !seen.has(coin.id)).sort(compare);

    for (const coin of coins) {
      seen.add(coin.id);
      result.push(coin);
    }
  }

  return result;
};

const selectGainers = (data: MarketsData) => selectMovers(data, true);
const selectLosers = (data: MarketsData) => selectMovers(data, false);

const useMarketsList = (select: MarketsSelect, enabled = true) => {
  const { data, isLoading, isError, refetch, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfiniteQuery({
    ...coinsMarketsInfiniteQuery,
    select,
    enabled,
  });

  const loadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  return { coins: data ?? [], isLoading, isError, refetch, loadMore, isFetchingMore: isFetchingNextPage };
};

export const useAllCoins = (enabled = true) => useMarketsList(selectUniqueCoins, enabled);
export const useGainers = (enabled = true) => useMarketsList(selectGainers, enabled);
export const useLosers = (enabled = true) => useMarketsList(selectLosers, enabled);
