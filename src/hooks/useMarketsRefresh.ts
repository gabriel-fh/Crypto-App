import { coinsMarketsInfiniteQuery } from "@/service/queries/coins.queries";
import { onlineManager, useQueryClient } from "@tanstack/react-query";
import { useCallback, useState } from "react";


export const useMarketsRefresh = () => {
  const queryClient = useQueryClient();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const refresh = useCallback(async () => {
    if (!onlineManager.isOnline()) {
      queryClient.refetchQueries({ queryKey: coinsMarketsInfiniteQuery.queryKey });
      return;
    }

    queryClient.setQueryData(coinsMarketsInfiniteQuery.queryKey, (previous) =>
      previous && previous.pages.length > 1
        ? { pages: previous.pages.slice(0, 1), pageParams: previous.pageParams.slice(0, 1) }
        : previous,
    );

    setIsRefreshing(true);
    try {
      await queryClient.refetchQueries({ queryKey: coinsMarketsInfiniteQuery.queryKey });
    } finally {
      setIsRefreshing(false);
    }
  }, [queryClient]);

  return { refresh, isRefreshing };
};
