import { useInfiniteQuery, type InfiniteData } from "@tanstack/react-query";
import { coinsMarketsInfiniteQuery } from "@/service/queries/coins.queries";
import type { Coin } from "@/types/coin";
import { resolveQueryState } from "@/utils/queryState";

// Quantas moedas o destaque da Home mostra.
const TOP_GAINERS_COUNT = 10;

const selectTopGainers = (data: InfiniteData<Coin[], number>) =>
  data.pages[0]
    .filter((coin) => coin.price_change_percentage_24h != null)
    .sort((a, b) => b.price_change_percentage_24h! - a.price_change_percentage_24h!)
    .slice(0, TOP_GAINERS_COUNT);

export function useTopGainers() {
  const { data, isPaused, isError, error, dataUpdatedAt } = useInfiniteQuery({
    ...coinsMarketsInfiniteQuery,
    select: selectTopGainers,
  });

  return {
    coins: data,
    state: resolveQueryState({ hasData: data != null, isPaused, isError, error }),
    updatedAt: dataUpdatedAt,
  };
}
