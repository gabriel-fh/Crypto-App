import { useInfiniteQuery } from "@tanstack/react-query";
import { getCoinsMarkets } from "../api/endpoints";
import type { Coin } from "@/types/coin";
import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";

export function useCoinsMarkets(): UseInfiniteQueryResult<InfiniteData<Coin[], unknown>, Error> {
  return useInfiniteQuery({
    queryKey: ["coins", "markets"],
    queryFn: ({ pageParam, signal }) => getCoinsMarkets({ page: pageParam, signal }),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => (lastPage.length > 0 ? allPages.length + 1 : undefined),
  });
}
