import { infiniteQueryOptions } from "@tanstack/react-query";
import { getCoinsMarkets, MARKETS_PER_PAGE } from "../api/endpoints";

export const coinsMarketsInfiniteQuery = infiniteQueryOptions({
  queryKey: ["coins", "markets", "infinite"],
  initialPageParam: 1,
  queryFn: ({ pageParam, signal }) =>
    getCoinsMarkets({ page: pageParam, signal, sparkline: true }),
  getNextPageParam: (lastPage, allPages) => (lastPage.length < MARKETS_PER_PAGE ? undefined : allPages.length + 1),
});