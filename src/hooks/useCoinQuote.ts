import { useMemo } from "react";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { useIsFocused } from "expo-router";
import { PRICE_POLL_INTERVAL } from "@/constants/api";
import { coinsMarketsInfiniteQuery, simplePriceQuery } from "@/service/queries/coins.queries";
import { resolveQueryState } from "@/utils/queryState";
import { oldestTimestamp } from "@/utils/dataAge";

export const useCoinQuote = (id: string) => {
  const isFocused = useIsFocused();

  const markets = useInfiniteQuery(coinsMarketsInfiniteQuery);

  const live = useQuery({
    ...simplePriceQuery(id),
    enabled: !!id && isFocused,
    refetchInterval: PRICE_POLL_INTERVAL,
  });

  const coin = useMemo(() => markets.data?.pages.flat().find((item) => item.id === id), [markets.data, id]);

  const price = live.data ?? coin?.current_price;

  const refetch = () => {
    live.refetch();
    markets.refetch();
  };

  return {
    coin,
    price,
    updatedAt: oldestTimestamp([live.dataUpdatedAt, markets.dataUpdatedAt]),
    state: resolveQueryState({
      hasData: price != null,
      isPaused: markets.isPaused || live.isPaused,
      isError: markets.isError || live.isError,
      error: live.error ?? markets.error,
    }),
    refetch,
  };
};
