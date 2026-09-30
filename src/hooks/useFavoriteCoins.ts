import { coinsMarketsInfiniteQuery, favoriteCoinsQuery } from "@/service/queries/coins.queries";
import { useFavoriteIds } from "@/store/favorites.store";
import type { Coin } from "@/types/coin";
import { resolveQueryState } from "@/utils/queryState";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";
import { useIsRefetching } from "./useIsRefetching";

export const useFavoriteCoins = () => {
  const ids = useFavoriteIds();
  const queryClient = useQueryClient();
  const isRefreshing = useIsRefetching({ queryKey: favoriteCoinsQuery(ids).queryKey });

  const { data, isPaused, isError, error, refetch, dataUpdatedAt } = useQuery({
    ...favoriteCoinsQuery(ids),
    placeholderData: () => {
      const cached = queryClient.getQueryData(coinsMarketsInfiniteQuery.queryKey);
      const seeded = (cached?.pages.flat() ?? []).filter((coin) => ids.includes(coin.id));
      return seeded.length > 0 ? seeded : undefined;
    },
  });

  const coins = useMemo(() => {
    if (!data) return [];
    const byId = new Map(data.map((coin) => [coin.id, coin]));
    return ids.map((id) => byId.get(id)).filter((coin): coin is Coin => coin != null);
  }, [data, ids]);

  const refresh = useCallback(() => {
    refetch();
  }, [refetch]);

  return {
    coins,
    state: resolveQueryState({ hasData: ids.length === 0 || data != null, isPaused, isError, error }),
    refresh,
    isRefreshing,
    updatedAt: dataUpdatedAt,
  };
};
