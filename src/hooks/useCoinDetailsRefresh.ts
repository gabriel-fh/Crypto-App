import { coinByIdQuery, coinChartByIdQuery } from "@/service/queries/coins.queries";
import type { ChartDays } from "@/types/coin";
import { onlineManager, useQueryClient } from "@tanstack/react-query";
import { useCallback, useState } from "react";


export const useCoinDetailsRefresh = (id: string, days: ChartDays) => {
  const queryClient = useQueryClient();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const refresh = useCallback(async () => {
    const keys = [coinByIdQuery(id).queryKey, coinChartByIdQuery(id, days).queryKey];

    if (!onlineManager.isOnline()) {
      keys.forEach((queryKey) => queryClient.refetchQueries({ queryKey }));
      return;
    }

    setIsRefreshing(true);
    try {
      await Promise.all(keys.map((queryKey) => queryClient.refetchQueries({ queryKey })));
    } finally {
      setIsRefreshing(false);
    }
  }, [queryClient, id, days]);

  return { refresh, isRefreshing };
};
