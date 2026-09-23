import { infiniteQueryOptions, queryOptions } from "@tanstack/react-query";
import { getCoinsMarkets } from "../api/endpoints";

export const coinsMarketsQuery = queryOptions({
  queryKey: ["coins", "markets", "top-250"],
  queryFn: ({ signal }) => getCoinsMarkets({ page: 1, perPage: 250, signal, sparkline: true }),
});

export const coinsMarketsInfiniteQuery = infiniteQueryOptions({
  queryKey: ["coins", "markets", "infinite"],
  queryFn: ({ pageParam, signal }) => getCoinsMarkets({ page: pageParam, perPage: 50, signal, sparkline: true }),
  initialPageParam: 1,
  getNextPageParam: (lastPage, allPages) => (lastPage.length < 50 ? undefined : allPages.length + 1),
});

