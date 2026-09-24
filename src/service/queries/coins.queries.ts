import type { ChartDays } from "@/types/coin";
import { infiniteQueryOptions, queryOptions } from "@tanstack/react-query";
import { getCoinById, getCoinChartById, getCoinsMarkets, MARKETS_PER_PAGE } from "../api/endpoints";

export const coinsMarketsInfiniteQuery = infiniteQueryOptions({
  queryKey: ["coins", "markets", "infinite"],
  initialPageParam: 1,
  queryFn: ({ pageParam, signal }) => getCoinsMarkets({ page: pageParam, signal, sparkline: true }),
  getNextPageParam: (lastPage, allPages) => (lastPage.length < MARKETS_PER_PAGE ? undefined : allPages.length + 1),
});

export const coinByIdQuery = (id: string) =>
  queryOptions({
    queryKey: ["coins", "by-id", id],
    queryFn: ({ signal }) => getCoinById(id, signal),
    enabled: !!id,
  });

export const coinChartByIdQuery = (id: string, days: ChartDays) => {
  return queryOptions({
    queryKey: ["coins", "chart", id, days],
    queryFn: ({ signal }) => getCoinChartById(id, days, signal),
    enabled: !!id,
  });
};
