import { useInfiniteQuery } from "@tanstack/react-query";
import { coinsMarketsInfiniteQuery } from "@/service/queries/coins.queries";
import type { InfiniteData } from "@tanstack/react-query";
import type { Coin } from "@/types/coin";

const selectUniqueCoins = (data: InfiniteData<Coin[], number>) => {
  const seen = new Set<string>();

  return data.pages.flat().filter((coin) => {
    if (seen.has(coin.id)) return false;
    seen.add(coin.id);
    return true;
  });
};

export const useAllCoins = () => {
  const { data, isLoading, isError, refetch, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfiniteQuery({
    ...coinsMarketsInfiniteQuery,
    select: selectUniqueCoins,
  });

  const loadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  return {
    coins: data ?? [],
    isLoading,
    isError,
    refetch,
    loadMore,
    isFetchingMore: isFetchingNextPage,
  };
};
