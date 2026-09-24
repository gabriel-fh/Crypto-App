import { infiniteQueryOptions } from "@tanstack/react-query";
import { getCoinsMarkets } from "../api/endpoints";

export const coinsMarketsInfiniteQuery = infiniteQueryOptions({
  queryKey: ["coins", "markets", "infinite"],
  initialPageParam: 1,
  structuralSharing: false,
  queryFn: ({ pageParam, signal }) =>
    getCoinsMarkets({ page: pageParam, signal, sparkline: true }),
  getNextPageParam: (lastPage, allPages) => (lastPage.length < 250 ? undefined : allPages.length + 1),
});