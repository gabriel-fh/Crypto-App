import { infiniteQueryOptions, queryOptions } from "@tanstack/react-query";
import { getCoinsMarkets } from "../api/endpoints";

export const coinsMarketsQuery = queryOptions({
  queryKey: ["coins", "markets", "top-250"],
  queryFn: ({ signal }) => getCoinsMarkets({ signal, sparkline: true }),
});

export const coinsMarketsInfiniteQuery = infiniteQueryOptions({
  queryKey: ["coins", "markets", "infinite"],
  initialPageParam: 1,
  queryFn: ({ pageParam, signal }) =>
    getCoinsMarkets({ page: pageParam, signal, sparkline: true }),
  getNextPageParam: (lastPage, allPages) => (lastPage.length < 250 ? undefined : allPages.length + 1),
});