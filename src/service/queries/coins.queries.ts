import type { ChartDays } from "@/types/coin";
import { infiniteQueryOptions, queryOptions } from "@tanstack/react-query";
import { MARKETS_PER_PAGE } from "@/constants/api";
import { getCoinById, getCoinChartById, getCoinsMarkets, getSimplePrice } from "../api/endpoints";

export const coinsMarketsInfiniteQuery = infiniteQueryOptions({
  queryKey: ["coins", "markets", "infinite"],
  initialPageParam: 1,
  queryFn: ({ pageParam, signal }) => getCoinsMarkets({ page: pageParam, signal, sparkline: true }),
  getNextPageParam: (lastPage, allPages) => (lastPage.length < MARKETS_PER_PAGE ? undefined : allPages.length + 1),
});

export const favoriteCoinsQuery = (ids: string[]) =>
  queryOptions({
    queryKey: ["coins", "markets", "by-ids", [...ids].sort()],
    queryFn: ({ signal }) => getCoinsMarkets({ ids, signal, sparkline: true, perPage: ids.length }),
    enabled: ids.length > 0,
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

export const simplePriceQuery = (id: string) =>
  queryOptions({
    queryKey: ["coins", "price", id],
    queryFn: ({ signal }) => getSimplePrice(id, signal),
    staleTime: 0,
    enabled: !!id,
  });
