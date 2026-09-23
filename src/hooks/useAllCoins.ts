import { coinsMarketsInfiniteQuery } from "@/service/queries/coins.queries";
import { useInfiniteQuery } from "@tanstack/react-query";

export const useAllCoins = () => {
  const { data, isLoading, isError, refetch } = useInfiniteQuery(coinsMarketsInfiniteQuery);

  const coins = data?.pages.flat() ?? [];

  return { coins, isLoading, isError, refetch };
};
