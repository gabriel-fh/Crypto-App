import { infiniteQueryOptions, queryOptions, type QueryClient } from "@tanstack/react-query";
import { DATA_STALE_TIME, MARKETS_PER_PAGE, MARKETS_STALE_TIME } from "@/constants/api";
import type { ChartDays } from "@/types/coin";
import {
  getCoinById,
  getCoinChartById,
  getCoinsMarkets,
  getSimplePrice,
  getSimplePrices,
  searchCoinIds,
} from "../api/endpoints";

export const coinsMarketsInfiniteQuery = infiniteQueryOptions({
  queryKey: ["coins", "markets", "infinite"],
  initialPageParam: 1,
  queryFn: ({ pageParam, signal }) => getCoinsMarkets({ page: pageParam, signal, sparkline: true }),
  getNextPageParam: (lastPage, allPages) => (lastPage.length < MARKETS_PER_PAGE ? undefined : allPages.length + 1),
  staleTime: MARKETS_STALE_TIME,
});

export const favoriteCoinsQuery = (ids: string[]) =>
  queryOptions({
    queryKey: ["coins", "markets", "by-ids", [...ids].sort()],
    queryFn: ({ signal }) => getCoinsMarkets({ ids, signal, sparkline: true, perPage: ids.length }),
    enabled: ids.length > 0,
  });

// Duas requisições encadeadas porque a /search não traz preço: primeiro os ids, depois
// a mesma /coins/markets dos favoritos. É o que faz uma moeda fora do top 250 aparecer
// na busca com cotação.
export const coinSearchQuery = (term: string) =>
  queryOptions({
    queryKey: ["coins", "search", term],
    queryFn: async ({ signal }) => {
      const ids = await searchCoinIds(term, signal);
      if (ids.length === 0) return [];

      return getCoinsMarkets({ ids, signal, sparkline: true, perPage: ids.length });
    },
    staleTime: DATA_STALE_TIME,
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

export const alertPricesKey = ["coins", "price", "by-ids"] as const;

// Uma requisição só cobre todas as moedas com alerta pendente.
export const simplePricesQuery = (ids: string[]) =>
  queryOptions({
    queryKey: [...alertPricesKey, [...ids].sort()],
    queryFn: ({ signal }) => getSimplePrices(ids, signal),
    staleTime: 0,
    enabled: ids.length > 0,
  });

// Revalidar a query infinita refaz todas as páginas abertas, uma requisição cada.
// Descartar as extras antes deixa a atualização em uma só.
export const collapseMarketsToFirstPage = (queryClient: QueryClient) => {
  const state = queryClient.getQueryState(coinsMarketsInfiniteQuery.queryKey);
  if (!state?.data || state.data.pages.length <= 1) return;

  // O updatedAt original tem que ser preservado, poissem ele o cache passa por recém-buscado
  // e nem a revalidação de montagem nem a de volta do background dispara.
  queryClient.setQueryData(
    coinsMarketsInfiniteQuery.queryKey,
    { pages: state.data.pages.slice(0, 1), pageParams: state.data.pageParams.slice(0, 1) },
    { updatedAt: state.dataUpdatedAt },
  );
};
