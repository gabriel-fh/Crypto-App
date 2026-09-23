import { useInfiniteQuery } from "@tanstack/react-query";
import { coinsMarketsInfiniteQuery } from "@/service/queries/coins.queries";

export const useAllCoins = () => {
  const { data, isLoading, isError, refetch, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useInfiniteQuery(coinsMarketsInfiniteQuery);

  const coins = data?.pages.flat() ?? [];

  const loadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  return {
    coins,
    isLoading,
    isError,
    refetch,
    loadMore,
    isFetchingMore: isFetchingNextPage,
  };
};
