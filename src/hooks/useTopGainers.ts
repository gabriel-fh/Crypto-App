import { coinsMarketsInfiniteQuery } from "@/service/queries/coins.queries";
import { resolveQueryState } from "@/utils/queryState";
import { useInfiniteQuery } from "@tanstack/react-query";

export function useTopGainers() {
  const { data, isPaused, isError, error, dataUpdatedAt } = useInfiniteQuery({
    ...coinsMarketsInfiniteQuery,
    select: (data) =>
      data.pages[0]
        .filter((c) => c.price_change_percentage_24h != null)
        .sort((a, b) => b.price_change_percentage_24h! - a.price_change_percentage_24h!)
        .slice(0, 10),
  });

  return {
    coins: data,
    state: resolveQueryState({ hasData: data != null, isPaused, isError, error }),
    updatedAt: dataUpdatedAt,
  };
}
