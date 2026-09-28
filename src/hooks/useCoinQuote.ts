import { useMemo } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { coinsMarketsInfiniteQuery } from "@/service/queries/coins.queries";
import { resolveQueryState } from "@/utils/queryState";

// Reaproveita a listagem do Mercado: sem requisição nova e já persistida para uso offline.
export const useCoinQuote = (id: string) => {
  const { data, isPaused, isError, error, refetch } = useInfiniteQuery(coinsMarketsInfiniteQuery);

  const coin = useMemo(() => data?.pages.flat().find((item) => item.id === id), [data, id]);

  return {
    coin,
    state: resolveQueryState({ hasData: data != null, isPaused, isError, error }),
    refetch,
  };
};
